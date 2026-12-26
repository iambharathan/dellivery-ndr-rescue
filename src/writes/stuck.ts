import { and, asc, eq } from "drizzle-orm";
import type { Db, Tx } from "@/db/client";
import { timelineEvents, tmsWrites, type TmsWrite } from "@/db/schema";
import { describe } from "./intent";

/**
 * When the TMS never answers clearly, we stop after six hours and mark the write `needs_human`, and with it
 * everything that waited behind it (see settle.ts). Such writes block every later change to the parcel, because
 * nobody knows if they were done. These are a person's two ways out.
 */

export function stuckWrites(db: Db, shipmentId: string): Promise<TmsWrite[]> {
  return db
    .select()
    .from(tmsWrites)
    .where(and(eq(tmsWrites.shipmentId, shipmentId), eq(tmsWrites.status, "needs_human")))
    .orderBy(asc(tmsWrites.seq));
}

/**
 * Puts stuck writes back in the line. Now call `settle`: it looks at the parcel before it sends, and it sends
 * with the same key. So even if the first try did arrive, nothing is booked twice.
 */
export async function reopen(tx: Tx, writes: TmsWrite[], username: string): Promise<void> {
  for (const write of writes) {
    const status = write.sends > 0 ? "unknown" : "pending";
    await change(tx, write, { status, errorCode: null, leaseUntil: null }, username, "write.retried", "checking the TMS and trying again");
  }
}

/** Ends writes that are not in the TMS, so that the parcel is free for the next change. */
export async function giveUp(tx: Tx, writes: TmsWrite[], username: string): Promise<void> {
  for (const write of writes) {
    const values = { status: "rejected", errorCode: "GIVEN_UP", settledAt: new Date() } as const;
    await change(tx, write, values, username, "write.given_up", "given up, it is not in the TMS");
  }
}

async function change(tx: Tx, write: TmsWrite, values: Partial<TmsWrite>, username: string, kind: string, what: string): Promise<void> {
  const changed = await tx
    .update(tmsWrites)
    .set(values)
    .where(and(eq(tmsWrites.id, write.id), eq(tmsWrites.status, "needs_human")))
    .returning({ id: tmsWrites.id });
  if (changed.length === 0) return; // Somebody else was faster.
  await tx.insert(timelineEvents).values({
    tenantId: write.tenantId,
    shipmentId: write.shipmentId,
    kind,
    actor: username,
    summary: `${describe(write)}: ${what}`,
    data: { write_id: write.id, action: write.action },
  });
}
