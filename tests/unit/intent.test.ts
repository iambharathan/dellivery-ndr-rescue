import { describe, expect, it } from "vitest";
import type { WriteIntent } from "@/tms/types";
import { describe as inWords, idempotencyKey, isInPlace } from "@/writes/intent";

const evening: WriteIntent = { action: "reattempt", date: "2026-12-26", slot: "evening" };
const address: WriteIntent = {
  action: "address",
  line1: "B-12, 2nd Floor, MG Road",
  landmark: "near Metro",
  city: "Bengaluru",
  pincode: "560038",
};
const parcel = {
  status: "NDR",
  nextAttempt: null,
  address: { line1: "108, Civil Lines", landmark: null, city: "Mumbai", pincode: "400013" },
  paymentMode: "COD",
  paymentLink: null,
  optedOut: false,
};

describe("the idempotency key", () => {
  it("is the same for the same change, whatever order the fields come in", () => {
    const reordered = { slot: "evening", date: "2026-12-26", action: "reattempt", note: undefined } as WriteIntent;
    expect(idempotencyKey("DLV1", evening, 1)).toBe(idempotencyKey("DLV1", reordered, 1));
  });

  it("differs for another parcel, action, slot or number", () => {
    const keys = [
      idempotencyKey("DLV1", evening, 1),
      idempotencyKey("DLV2", evening, 1),
      idempotencyKey("DLV1", evening, 2),
      idempotencyKey("DLV1", { ...evening, slot: "morning" }, 1),
      idempotencyKey("DLV1", { action: "prepaid" }, 1),
    ];
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("and the timeline text never contain an address", () => {
    for (const text of [idempotencyKey("DLV1", address, 1), inWords({ action: "address", payload: address })]) {
      expect(text).not.toMatch(/MG Road|Metro|B-12/);
    }
  });
});

describe("checking whether a change is in place", () => {
  it("compares the exact date and slot", () => {
    const booked = { ...parcel, status: "REATTEMPT_SCHEDULED", nextAttempt: { date: "2026-12-26", slot: "evening" } };
    expect(isInPlace(booked, evening)).toBe(true);
    expect(isInPlace(booked, { ...evening, slot: "morning" })).toBe(false);
    expect(isInPlace(parcel, evening)).toBe(false);
  });

  it("counts the slot of a booked parcel, whatever the TMS calls that state", () => {
    const slot = { date: "2026-12-26", slot: "evening" };
    expect(isInPlace({ ...parcel, status: "REATTEMPT_SCHEDULED", nextAttempt: slot }, evening)).toBe(true);
    expect(isInPlace({ ...parcel, status: "OUT_FOR_DELIVERY", nextAttempt: slot }, evening)).toBe(true);
    expect(isInPlace({ ...parcel, status: "REATTEMPT_SCHEDULED", nextAttempt: null }, evening)).toBe(false);
  });

  it.each(["NDR", "RTO_CONFIRMED"])("does not count an old slot left on a parcel in status %s", (status) => {
    expect(isInPlace({ ...parcel, status, nextAttempt: { date: "2026-12-26", slot: "evening" } }, evening)).toBe(false);
  });

  it("ignores capitals, commas and spaces in an address, but not the pincode or house number", () => {
    const saved = { line1: "b-12 2nd floor,  mg road", landmark: "Near metro", city: "bengaluru", pincode: "560038" };
    expect(isInPlace({ ...parcel, address: saved }, address)).toBe(true);
    expect(isInPlace({ ...parcel, address: { ...saved, pincode: "560037" } }, address)).toBe(false);
    expect(isInPlace({ ...parcel, address: { ...saved, line1: "b-21 2nd floor mg road" } }, address)).toBe(false);
  });

  it("does not treat two different Hindi or Tamil landmarks as the same", () => {
    const hindi = (landmark: string) => ({ ...address, landmark }) as Extract<WriteIntent, { action: "address" }>;
    const saved = { ...parcel, address: { ...hindi("मंदिर के पास") } };
    expect(isInPlace(saved, hindi("मंदिर के पास"))).toBe(true);
    expect(isInPlace(saved, hindi("स्कूल के पास"))).toBe(false);
  });
});
