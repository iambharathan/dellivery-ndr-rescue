import { and, count, eq, inArray, sql } from "drizzle-orm";
import type { Tx } from "@/db/client";
import { shipments, timelineEvents, tmsWrites, type TmsWrite } from "@/db/schema";
import { isReturning, writeIntent, type WriteIntent } from "@/tms/types";
import { describe, fingerprint, idempotencyKey, isInPlace, savedParcel } from "./intent";

export const OPEN = ["pending", "unknown", "needs_human"] as const;

/**
 * Whoever saves a write also sends it, right away. If their server dies in between, the background
 * sweep picks the write up after this long.
 */
const SAFETY_NET = sql`now() + interval '2 minutes'`;

export type WriteRequest =
  /** Saved. Now call `settle`. */
  | { kind: "saved"; write: TmsWrite }
  /** The same change is already on its way, for example after a double "yes". */
  | { kind: "already_saved"; write: TmsWrite }
  /** The parcel is already like that. There is nothing to send. */
  | { kind: "already_done" }
  /** An earlier change must be settled first: this one by us, or by a person if it needs one. */
  | { kind: "blocked"; write: TmsWrite }
  /** Not allowed any more: the customer opted out, or the parcel is going back. */
  | { kind: "refused"; reason: "OPTED_OUT" | "RETURNING" };

/**
 * Step 1 of every change in the TMS: write down what we are about to do.
 *
 * It takes a transaction, so the customer's "yes" and the write it causes are saved together or not
 * at all. Nothing is sent here.
 */
export async function requestWrite(
  tx: Tx,
  input: { shipmentId: string; intent: WriteIntent; requestedBy: string },
): Promise<WriteRequest> {
  const intent = writeIntent.parse(input.intent);

  // Lock the parcel. Two requests for it now go one after the other, and the second sees the first.
  const [parcel] = await tx.select().from(shipments).where(eq(shipments.id, input.shipmentId)).for("update");
  if (!parcel) throw new Error(`Unknown shipment ${input.shipmentId}`);

  const open = await tx
    .select()
    .from(tmsWrites)
    .where(and(eq(tmsWrites.shipmentId, parcel.id), inArray(tmsWrites.status, [...OPEN])));
  const sameAction = open.find((w) => w.action === intent.action);
  if (sameAction) {
    const same = fingerprint(writeIntent.parse(sameAction.payload)) === fingerprint(intent);
    return { kind: same ? "already_saved" : "blocked", write: sameAction };
  }
  const stuck = open.find((w) => w.status === "needs_human");
  // STOP must always get through, whatever else is stuck.
  if (stuck && intent.action !== "opt_out") return { kind: "blocked", write: stuck };

  const current = savedParcel(parcel);
  if (isInPlace(current, intent)) return { kind: "already_done" };
  if (parcel.optedOut) return { kind: "refused", reason: "OPTED_OUT" };
  // The TMS would accept a booking for a parcel that is on its way back. We do not.
  if (isReturning(current) && intent.action !== "opt_out") return { kind: "refused", reason: "RETURNING" };

  const [done] = await tx
    .select({ n: count() })
    .from(tmsWrites)
    .where(
      and(
        eq(tmsWrites.shipmentId, parcel.id),
        eq(tmsWrites.action, intent.action),
        eq(tmsWrites.status, "confirmed"),
      ),
    );

  const [write] = await tx
    .insert(tmsWrites)
    .values({
      tenantId: parcel.tenantId,
      shipmentId: parcel.id,
      action: intent.action,
      payload: intent,
      idempotencyKey: idempotencyKey(parcel.awb, intent, (done?.n ?? 0) + 1),
      requestedBy: input.requestedBy,
      nextTryAt: SAFETY_NET,
    })
    .returning();
  if (!write) throw new Error("The write was not saved");

  await tx.insert(timelineEvents).values({
    tenantId: parcel.tenantId,
    shipmentId: parcel.id,
    kind: "write.saved",
    actor: input.requestedBy,
    summary: `${describe(write)}: sending to the TMS`,
    data: { write_id: write.id, action: intent.action, key: write.idempotencyKey },
  });
  return { kind: "saved", write };
}
