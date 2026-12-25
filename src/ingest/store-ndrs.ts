import { and, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { ndrEvents, shipments, timelineEvents, type NdrEvent } from "@/db/schema";
import type { TmsNdr } from "@/tms/types";

/**
 * Saves failed deliveries, and returns only the ones we had not seen before.
 *
 * Safe to call again with the same rows, from any number of workers at once: the unique indexes on
 * (tenant, AWB) and (tenant, NDR id) decide what is new, not a check in code.
 */
export async function storeNdrs(
  db: Db,
  tenantId: string,
  ndrs: TmsNdr[],
  source: NdrEvent["source"],
): Promise<NdrEvent[]> {
  if (ndrs.length === 0) return [];
  // Always in the same order, so two workers saving the same page cannot deadlock.
  const rows = ndrs.toSorted((a, b) => (a.ndr_id < b.ndr_id ? -1 : 1));

  return db.transaction(async (tx) => {
    const created = await tx
      .insert(shipments)
      .values(rows.map((ndr) => ({ tenantId, awb: ndr.awb, items: ndr.items, ...parcelFields(ndr) })))
      .onConflictDoNothing({ target: [shipments.tenantId, shipments.awb] })
      .returning({ id: shipments.id });
    const known = await tx
      .select({ id: shipments.id, awb: shipments.awb })
      .from(shipments)
      .where(and(eq(shipments.tenantId, tenantId), inArray(shipments.awb, rows.map((r) => r.awb))));
    const idOf = new Map(known.map((s) => [s.awb, s.id]));

    const added = await tx
      .insert(ndrEvents)
      .values(
        rows.map((ndr) => ({
          tenantId,
          shipmentId: idOf.get(ndr.awb)!,
          ndrId: ndr.ndr_id,
          reasonCode: ndr.reason_code,
          courierRemark: ndr.courier_remark,
          attemptNo: ndr.attempt_no,
          attemptedAt: ndr.attempted_at,
          source,
        })),
      )
      .onConflictDoNothing({ target: [ndrEvents.tenantId, ndrEvents.ndrId] })
      .returning();
    if (added.length === 0) return [];

    // A parcel we already knew has failed again: whatever was booked before is over.
    const createdIds = new Set(created.map((s) => s.id));
    for (const event of added.filter((e) => !createdIds.has(e.shipmentId))) {
      const ndr = rows.find((r) => r.ndr_id === event.ndrId)!;
      await tx
        .update(shipments)
        .set({ ...parcelFields(ndr), nextAttemptDate: null, nextAttemptSlot: null, updatedAt: sql`now()` })
        .where(eq(shipments.id, event.shipmentId));
    }

    await tx.insert(timelineEvents).values(
      added.map((event) => ({
        tenantId,
        shipmentId: event.shipmentId,
        kind: "ndr.received",
        actor: "tms",
        summary: `Delivery attempt ${event.attemptNo} failed: ${event.courierRemark || event.reasonCode}`,
        data: { ndr_id: event.ndrId, reason_code: event.reasonCode, attempted_at: event.attemptedAt },
      })),
    );
    return added;
  });
}

function parcelFields(ndr: TmsNdr) {
  return {
    brand: ndr.brand,
    // The feed only lists parcels whose last delivery attempt failed.
    status: "NDR",
    codAmount: ndr.cod_amount,
    paymentMode: ndr.payment_mode,
    customerName: ndr.customer.name,
    customerPhone: ndr.customer.phone,
    preferredLanguage: ndr.customer.preferred_language,
    addressLine1: ndr.address.line1,
    landmark: ndr.address.landmark,
    city: ndr.address.city,
    pincode: ndr.address.pincode,
  };
}
