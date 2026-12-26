import { and, eq, inArray, ne, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { shipments, timelineEvents, tmsWrites, type TmsWrite } from "@/db/schema";
import { log } from "@/lib/log";
import { backoffMs, sleep } from "@/lib/sleep";
import { DEFAULT_TIMING, NO_TIME_LEFT, TRIES_IN_A_ROW, type TmsClient } from "@/tms/client";
import { TmsNoAnswer, TmsRejected } from "@/tms/errors";
import { writeIntent, type ParcelState } from "@/tms/types";
import { describe, isInPlace, parcelColumns } from "./intent";
import { OPEN } from "./request";

/** A worker keeps a write for this long past its deadline. After that, others assume it died. */
const LEASE_MARGIN_MS = 15_000;
/** In the background, one stuck parcel may take this long before the next one gets its turn. */
const SWEEP_SHARE_MS = 20_000;
/** Still no clear answer after this long: a person must look. */
const GIVE_UP_AFTER_MS = 6 * 60 * 60 * 1000;

const WAITING = ["pending", "unknown"] as const;

export interface SettleDeps {
  db: Db;
  tms: TmsClient;
  backoff?: { baseMs: number; maxMs: number };
}

type ClaimedWrite = TmsWrite & { awb: string };

/**
 * Step 2 of every change in the TMS: send it, and find out for certain what happened.
 *
 * Returns the write as it stands at the deadline, or after ten tries without a clear answer. If it is still open,
 * nothing is lost: the background sweep (`settleDue`) carries on with the same key.
 */
export async function settle(
  deps: SettleDeps,
  write: Pick<TmsWrite, "id" | "shipmentId">,
  { deadline = Date.now() + DEFAULT_TIMING.budgetMs }: { deadline?: number } = {},
): Promise<TmsWrite> {
  let outOfTime = false;
  for (;;) {
    const current = await deps.db.query.tmsWrites.findFirst({ where: eq(tmsWrites.id, write.id) });
    if (!current) throw new Error(`Unknown write ${write.id}`);
    const isWaiting = current.status === "pending" || current.status === "unknown";
    if (!isWaiting || outOfTime || Date.now() >= deadline) return current;

    // Changes to one parcel go out in order, so this may first settle an earlier one.
    const next = await claimNext(deps.db, write.shipmentId, deadline);
    if (next) outOfTime = (await sendUntilCertain(deps, next, deadline)) === "out_of_time";
    // Another worker has it. Wait for their result instead of sending our own.
    else await sleep(Math.min(200, Math.max(0, deadline - Date.now())));
  }
}

/**
 * The background sweep: finishes writes whose worker died or ran out of time.
 * `tmsFor` builds the client for the tenant that owns the write.
 */
export async function settleDue(
  deps: Omit<SettleDeps, "tms"> & { tmsFor: (tenantId: string) => Promise<TmsClient> },
  { deadline, limit = 50, shareMs = SWEEP_SHARE_MS }: { deadline: number; limit?: number; shareMs?: number },
): Promise<TmsWrite[]> {
  const due = await deps.db
    .select()
    .from(tmsWrites)
    .where(
      and(
        inArray(tmsWrites.status, [...WAITING]),
        sql`${tmsWrites.nextTryAt} <= now()`,
        sql`(${tmsWrites.leaseUntil} is null or ${tmsWrites.leaseUntil} < now())`,
      ),
    )
    // Longest overdue first. One that keeps failing moves back in the line each time.
    .orderBy(tmsWrites.nextTryAt)
    .limit(limit);

  const results: TmsWrite[] = [];
  for (const write of due) {
    if (Date.now() >= deadline) break;
    try {
      const tms = await deps.tmsFor(write.tenantId);
      results.push(await settle({ ...deps, tms }, write, { deadline: Math.min(deadline, Date.now() + shareMs) }));
    } catch (error) {
      // Our own fault, such as a stored API key we cannot decrypt. It must not stop the other writes.
      log.error("write.sweep_failed", { write_id: write.id, key: write.idempotencyKey, error });
      await postpone(deps.db, write, "SWEEP_FAILED");
    }
  }
  return results;
}

/** The heart of the promise "one confirmation, one booking". */
async function sendUntilCertain(
  { db, tms, backoff = { baseMs: 250, maxMs: 8_000 } }: SettleDeps,
  write: ClaimedWrite,
  deadline: number,
): Promise<"settled" | "out_of_time"> {
  const intent = writeIntent.parse(write.payload);
  let wasSent = write.sends > 0;
  let mayHaveArrived = wasSent;
  let lastProblem = write.errorCode ?? NO_TIME_LEFT;
  const remember = ({ detail }: TmsNoAnswer) => {
    if (detail !== NO_TIME_LEFT) lastProblem = detail;
  };

  for (let attempt = 1; ; attempt++) {
    // An earlier send may have worked without us hearing about it. Look before sending again.
    if (mayHaveArrived) {
      try {
        const seen = await tms.getParcel(write.awb, { deadline });
        if (isInPlace(seen, intent)) return confirm(db, write, seen, "read_back");
      } catch (error) {
        if (error instanceof TmsNoAnswer) {
          // Not even looking gets an answer, so the TMS is down or our time is up.
          remember(error);
          return postpone(db, write, lastProblem, wasSent);
        }
        if (!(error instanceof TmsRejected)) throw error;
      }
    }
    if (attempt > TRIES_IN_A_ROW || Date.now() >= deadline) return postpone(db, write, lastProblem, wasSent);

    try {
      const { parcel, replayed } = await tms.write(write.awb, intent, {
        idempotencyKey: write.idempotencyKey,
        deadline,
        beforeSend: () => {
          wasSent = true;
          return markSent(db, write.id);
        },
      });
      // The TMS says OK to a reused key without doing anything, so check that it did what we asked.
      if (parcel.awb === write.awb && isInPlace(parcel, intent)) {
        return confirm(db, write, parcel, replayed ? "replay" : "reply");
      }
      return stop(db, write, "needs_human", "REPLY_DOES_NOT_MATCH");
    } catch (error) {
      if (error instanceof FinishedElsewhere) return "settled";
      if (error instanceof TmsRejected) {
        // A bad API key says nothing about the booking, and needs a person to fix it.
        const badKey = error.httpStatus === 401 || error.httpStatus === 403;
        return stop(db, write, badKey ? "needs_human" : "rejected", error.code);
      }
      if (!(error instanceof TmsNoAnswer)) throw error;
      // No clear answer is not a failure. Go round again while there is time.
      mayHaveArrived ||= error.mayHaveArrived;
      remember(error);
      const waitMs = backoffMs(attempt, backoff.baseMs, backoff.maxMs);
      if (Date.now() + waitMs >= deadline) return postpone(db, write, lastProblem, wasSent);
      await sleep(waitMs);
    }
  }
}

/** Takes the parcel's oldest waiting write, or returns null if another worker has it. */
async function claimNext(db: Db, shipmentId: string, deadline: number): Promise<ClaimedWrite | null> {
  const leaseMs = Math.max(0, deadline - Date.now()) + LEASE_MARGIN_MS;
  const [claimed] = await db
    .update(tmsWrites)
    .set({ leaseUntil: sql`now() + ${leaseMs} * interval '1 millisecond'` })
    .where(
      and(
        sql`${tmsWrites.id} = (
          select w.id from tms_writes w
          where w.shipment_id = ${shipmentId} and w.status in ('pending', 'unknown')
          order by w.seq limit 1)`,
        inArray(tmsWrites.status, [...WAITING]),
        sql`(${tmsWrites.leaseUntil} is null or ${tmsWrites.leaseUntil} < now())`,
      ),
    )
    .returning();
  if (!claimed) return null;
  const parcel = await db.query.shipments.findFirst({
    where: eq(shipments.id, shipmentId),
    columns: { awb: true },
  });
  if (!parcel) throw new Error(`Unknown shipment ${shipmentId}`);
  return { ...claimed, awb: parcel.awb };
}

/**
 * A worker can sleep through its lease, and another one then finishes the write. So before it sends or
 * saves a result, it checks that the write is still waiting. A late worker changes nothing.
 */
const stillWaiting = (writeId: string) =>
  and(eq(tmsWrites.id, writeId), inArray(tmsWrites.status, [...WAITING]));

class FinishedElsewhere extends Error {}

/** Marks it "unknown" just before it leaves. If the server dies now, the row tells the truth. */
async function markSent(db: Db, writeId: string): Promise<void> {
  const marked = await db
    .update(tmsWrites)
    .set({ status: "unknown", sends: sql`${tmsWrites.sends} + 1` })
    .where(stillWaiting(writeId))
    .returning({ id: tmsWrites.id });
  if (marked.length === 0) throw new FinishedElsewhere();
}

/**
 * The TMS has it. Save that, the parcel's new state and the timeline entry together.
 * A clear yes also settles a write that was already waiting for a person.
 */
async function confirm(
  db: Db,
  write: TmsWrite,
  parcel: ParcelState,
  via: "reply" | "replay" | "read_back",
): Promise<"settled"> {
  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(tmsWrites)
      .set({ status: "confirmed", confirmedVia: via, errorCode: null, leaseUntil: null, settledAt: sql`now()` })
      .where(and(eq(tmsWrites.id, write.id), inArray(tmsWrites.status, [...OPEN])))
      .returning();
    if (!updated) return; // Another worker confirmed it first.

    await tx
      .update(shipments)
      .set(parcelColumns(parcel))
      .where(eq(shipments.id, write.shipmentId));

    const how = {
      reply: "confirmed by the TMS",
      replay: "confirmed by the TMS (the first reply was lost, and it was not done twice)",
      read_back: "confirmed (the reply was lost, so we checked the parcel in the TMS)",
    }[via];
    await tx.insert(timelineEvents).values({
      tenantId: write.tenantId,
      shipmentId: write.shipmentId,
      kind: "write.confirmed",
      actor: "tms",
      summary: `${describe(write)}: ${how}`,
      data: { write_id: write.id, action: write.action, via, sends: updated.sends },
    });
  });
  return "settled";
}

/**
 * The TMS said no, or a person must look. Either way we stop sending.
 *
 * Changes queued behind this one stop too. They were agreed on the belief that this one would work:
 * booking a delivery after the address fix failed would send the courier to the wrong door.
 * An opt-out is the exception, because STOP must always get through.
 */
async function stop(
  db: Db,
  write: TmsWrite,
  status: "rejected" | "needs_human",
  code: string,
): Promise<"settled"> {
  const settledAt = status === "rejected" ? sql`now()` : null;
  await db.transaction(async (tx) => {
    const stopped = await tx
      .update(tmsWrites)
      .set({ status, errorCode: code, leaseUntil: null, settledAt })
      .where(stillWaiting(write.id))
      .returning({ id: tmsWrites.id });
    if (stopped.length === 0) return;
    log.warn(`write.${status}`, { write_id: write.id, key: write.idempotencyKey, code });

    const behind = await tx
      .update(tmsWrites)
      .set({ status, errorCode: "EARLIER_CHANGE_FAILED", settledAt })
      .where(
        and(
          eq(tmsWrites.shipmentId, write.shipmentId),
          eq(tmsWrites.status, "pending"),
          ne(tmsWrites.action, "opt_out"),
        ),
      )
      .returning({ id: tmsWrites.id });
    await tx.insert(timelineEvents).values({
      tenantId: write.tenantId,
      shipmentId: write.shipmentId,
      kind: `write.${status}`,
      actor: "tms",
      summary:
        status === "rejected"
          ? `${describe(write)}: refused by the TMS (${code})`
          : `${describe(write)}: a person needs to check this (${code})`,
      data: { write_id: write.id, action: write.action, code, also_stopped: behind.map((w) => w.id) },
    });
  });
  return "settled";
}

/**
 * Out of time. Leave it for the background sweep, a little later each time.
 *
 * After a long break many changes wait, and only 20 calls may go out in a minute. A change that had no turn yet
 * was never sent. That says nothing about the TMS, so no person has to look.
 */
async function postpone(db: Db, write: TmsWrite, detail: string, wasTried = true): Promise<"settled" | "out_of_time"> {
  const ageMs = Date.now() - write.createdAt.getTime();
  if (wasTried && ageMs > GIVE_UP_AFTER_MS) return stop(db, write, "needs_human", "NO_ANSWER");

  // The longer it has been waiting, the longer until the next try: 30 seconds at first, 10 minutes at most.
  const waitMs = wasTried ? Math.min(600_000, Math.max(30_000, ageMs / 2)) : 30_000;
  await db.transaction(async (tx) => {
    const postponed = await tx
      .update(tmsWrites)
      .set({
        leaseUntil: null,
        errorCode: detail,
        nextTryAt: sql`now() + ${waitMs} * interval '1 millisecond'`,
      })
      .where(stillWaiting(write.id))
      .returning({ id: tmsWrites.id });
    if (postponed.length === 0) return;
    log.warn("write.unconfirmed", { write_id: write.id, key: write.idempotencyKey, detail });

    // One line on the timeline is enough, however many times we try.
    if (!write.errorCode) {
      await tx.insert(timelineEvents).values({
        tenantId: write.tenantId,
        shipmentId: write.shipmentId,
        kind: "write.unconfirmed",
        actor: "tms",
        summary: `${describe(write)}: not confirmed by the TMS yet, still trying`,
        data: { write_id: write.id, action: write.action, detail },
      });
    }
  });
  return "out_of_time";
}
