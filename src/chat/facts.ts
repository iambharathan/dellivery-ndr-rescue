import type { NdrEvent, Shipment } from "@/db/schema";
import type { Facts } from "@/agent/state";
import { isReturning, SLOTS, type Slot } from "@/tms/types";

/** Everything the agent may know about a parcel, from our own copy of the TMS data. */
export function factsOf(shipment: Shipment, event: NdrEvent): Facts {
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
  };
}

function isSlot(value: string | null): value is Slot {
  return SLOTS.some((slot) => slot === value);
}
