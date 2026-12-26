import { and, eq } from "drizzle-orm";
import { STANDARD, type BrandPolicy } from "@/agent/policy";
import type { Facts } from "@/agent/state";
import type { Db, Tx } from "@/db/client";
import { brandPolicies, type Conversation, type NdrEvent, type Shipment } from "@/db/schema";
import { isReturning, SLOTS, type Slot } from "@/tms/types";

/** Everything the agent may know about a parcel: our own copy of the TMS data, and what the brand wants. */
export async function factsOf(db: Db | Tx, { channel }: Pick<Conversation, "channel">, shipment: Shipment, event: NdrEvent): Promise<Facts> {
  const returning = isReturning(shipment);
  const isBooked = !returning && shipment.status !== "NDR" && shipment.nextAttemptDate && isSlot(shipment.nextAttemptSlot);
  return {
    awb: shipment.awb,
    customerName: shipment.customerName,
    brand: shipment.brand,
    items: shipment.items.map((item) => (item.qty > 1 ? `${item.qty} x ${item.name}` : item.name)),
    amount: shipment.codAmount,
    isCod: !shipment.paymentMode.startsWith("PREPAID"),
    paymentLink: shipment.paymentLink,
    address: {
      line1: shipment.addressLine1,
      landmark: shipment.landmark,
      city: shipment.city,
      pincode: shipment.pincode,
    },
    booked: isBooked ? { date: shipment.nextAttemptDate!, slot: shipment.nextAttemptSlot as Slot } : null,
    isReturning: returning,
    reasonCode: event.reasonCode,
    courierRemark: event.courierRemark,
    failedAt: event.attemptedAt,
    policy: await policyOf(db, channel, shipment),
  };
}

function isSlot(value: string | null): value is Slot {
  return SLOTS.some((slot) => slot === value);
}

/**
 * Read again for every message, so a change counts at once. Test runs over the API always get the standard:
 * the console is open to every reviewer, and nobody should be able to break a test from there.
 */
export async function policyOf(db: Db | Tx, channel: Conversation["channel"], { tenantId, brand }: Shipment): Promise<BrandPolicy> {
  if (channel === "eval") return STANDARD;
  const row = await db.query.brandPolicies.findFirst({ where: and(eq(brandPolicies.tenantId, tenantId), eq(brandPolicies.brand, brand)) });
  return row?.policy ?? STANDARD;
}
