import type { Shipment, TmsWrite } from "@/db/schema";
import { sha256 } from "@/lib/crypto";
import { shortDay } from "@/lib/ist";
import { isReturning, writeIntent, type ParcelState, type WriteIntent } from "@/tms/types";

/** Compares text the way a person would: "B-12,  MG Road" and "b-12 mg road" are the same place. */
function sameText(a: string | null, b: string | null): boolean {
  const plain = (s: string | null) => (s ?? "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
  return plain(a) === plain(b);
}

/**
 * Is the parcel already the way this change would make it?
 *
 * Three places ask this: before saving (nothing to do), after a reply (did the TMS do what we
 * asked?), and after a lost reply (did it work after all?).
 */
export function isInPlace(parcel: Omit<ParcelState, "awb" | "timeline">, intent: WriteIntent): boolean {
  switch (intent.action) {
    case "reattempt":
      // The slot alone proves nothing: the TMS can leave an old one on a parcel that is not booked.
      return (
        parcel.status !== "NDR" &&
        !isReturning(parcel) &&
        parcel.nextAttempt?.date === intent.date &&
        parcel.nextAttempt.slot === intent.slot
      );
    case "address":
      return (
        parcel.address.pincode === intent.pincode &&
        sameText(parcel.address.line1, intent.line1) &&
        sameText(parcel.address.landmark, intent.landmark) &&
        sameText(parcel.address.city, intent.city)
      );
    case "prepaid":
      return parcel.paymentMode.startsWith("PREPAID");
    case "rto":
      return isReturning(parcel);
    case "opt_out":
      return parcel.optedOut;
  }
}

/** Our own copy of the parcel, in the shape `isInPlace` compares. */
export function savedParcel(s: Shipment): Omit<ParcelState, "awb" | "timeline"> {
  return {
    status: s.status,
    nextAttempt:
      s.nextAttemptDate && s.nextAttemptSlot ? { date: s.nextAttemptDate, slot: s.nextAttemptSlot } : null,
    address: { line1: s.addressLine1, landmark: s.landmark, city: s.city, pincode: s.pincode },
    paymentMode: s.paymentMode,
    paymentLink: s.paymentLink,
    optedOut: s.optedOut,
  };
}

/** The other way round: the parcel as the TMS just told us, as columns of our copy. */
export function parcelColumns(parcel: ParcelState) {
  return {
    status: parcel.status,
    nextAttemptDate: parcel.nextAttempt?.date ?? null,
    nextAttemptSlot: parcel.nextAttempt?.slot ?? null,
    addressLine1: parcel.address.line1,
    landmark: parcel.address.landmark,
    city: parcel.address.city,
    pincode: parcel.address.pincode,
    paymentMode: parcel.paymentMode,
    paymentLink: parcel.paymentLink,
    optedOut: parcel.optedOut,
    updatedAt: new Date(),
  };
}

/**
 * The key names one exact change to one parcel, for example
 * `DLV123:reattempt:2:9f86d081884c7d65`.
 *
 * - The parcel and the action are in it, because the TMS shares keys across the whole account:
 *   reuse a key on another parcel and it answers for the first one and does nothing.
 * - The fingerprint of the content is in it, because the TMS ignores changed content under an old
 *   key and still says OK.
 * - The number counts earlier confirmed changes, so morning, then evening, then morning again are
 *   three different bookings and not a repeat of the first.
 *
 * The content is hashed, so no address ends up in a header or a log.
 */
export function idempotencyKey(awb: string, intent: WriteIntent, number: number): string {
  return `${awb}:${intent.action}:${number}:${fingerprint(intent)}`;
}

export function fingerprint(intent: WriteIntent): string {
  const sorted = Object.entries(intent)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return sha256(JSON.stringify(sorted)).slice(0, 16);
}

/** For the timeline, in words an ops person would use. Addresses are left out on purpose. */
export function describe(write: Pick<TmsWrite, "action" | "payload">): string {
  const parsed = writeIntent.safeParse(write.payload);
  if (!parsed.success) return `Change in the TMS (${write.action})`;
  const intent = parsed.data;
  switch (intent.action) {
    case "reattempt":
      return `Re-attempt on ${shortDay(intent.date)}, ${intent.slot}`;
    case "address":
      return `New address, pincode ${intent.pincode}`;
    case "prepaid":
      return "Switch to prepaid";
    case "rto":
      return "Return to the seller";
    case "opt_out":
      return "Customer opted out of messages";
  }
}
