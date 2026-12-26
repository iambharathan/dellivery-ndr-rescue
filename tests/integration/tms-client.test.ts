import { describe, expect, it } from "vitest";
import { TRIES_IN_A_ROW } from "@/tms/client";
import { TmsNoAnswer, TmsRejected } from "@/tms/errors";
import { deliveryDates } from "../support/dates";
import { createWorld, FAST } from "../support/world";

const [day1] = deliveryDates(1) as [string];
const booking = { action: "reattempt", date: day1, slot: "evening" } as const;

describe("reading from the TMS", () => {
  it("tries again after an error, a cut connection and silence", async () => {
    const world = await createWorld({ ndrs: 1 });
    for (const fault of ["error_before", "drop_after", "hang_before"] as const) {
      world.tms.faults.next("GET", /ndr/, fault);
    }

    const page = await world.client().listOpenNdrs(1);

    expect(page.ndrs).toHaveLength(1);
    expect(await world.calls()).toMatchObject([
      { attempt: 1, outcome: "no_answer", httpStatus: 500, detail: "INTERNAL" },
      { attempt: 2, outcome: "no_answer", httpStatus: null },
      { attempt: 3, outcome: "no_answer", httpStatus: null, detail: "TIMEOUT" },
      { attempt: 4, outcome: "ok", httpStatus: 200 },
    ]);
  });

  it("gives up at the deadline", async () => {
    const world = await createWorld({ ndrs: 1 });
    world.tms.faults.randomly(1, { hang_before: 1 });
    const startedAt = Date.now();

    const reading = world.client().listOpenNdrs(1, { deadline: startedAt + 700 });

    await expect(reading).rejects.toBeInstanceOf(TmsNoAnswer);
    expect(Date.now() - startedAt).toBeLessThan(FAST.budgetMs / 2);
    expect((await world.calls()).length).toBeLessThan(TRIES_IN_A_ROW);
  });

  it("gives up after ten tries, however much time is left", async () => {
    const world = await createWorld({ ndrs: 1 });
    world.tms.faults.randomly(1, { error_before: 1 });

    const reading = world.client().listOpenNdrs(1, { deadline: Date.now() + 60_000 });

    await expect(reading).rejects.toMatchObject({ detail: "INTERNAL", mayHaveArrived: true });
    expect(await world.calls()).toHaveLength(TRIES_IN_A_ROW);
  });

  it("does not count it as a try when the TMS only asks us to slow down", async () => {
    const world = await createWorld({ ndrs: 1 });
    world.tms.faults.next("GET", /ndr/, "error_before", TRIES_IN_A_ROW - 1);
    world.tms.faults.next("GET", /ndr/, "turned_away");

    expect((await world.client().listOpenNdrs(1)).ndrs).toHaveLength(1);
    expect(await world.calls()).toHaveLength(TRIES_IN_A_ROW + 1);
  });

  it("does not retry a clear no", async () => {
    const world = await createWorld();
    const reading = world.client().getParcel("DLV_UNKNOWN");
    await expect(reading).rejects.toMatchObject({ httpStatus: 404, code: "NOT_FOUND" });
    await expect(reading).rejects.toBeInstanceOf(TmsRejected);
    expect(await world.calls()).toHaveLength(1);
  });

  it("finds one parcel's failed delivery with a single call, or null", async () => {
    const world = await createWorld({ ndrs: 60 });
    const last = world.tms.addNdr(world.apiKey, { reason_code: "COD_NOT_READY" });

    expect(await world.client().findNdr(last.awb)).toMatchObject({ awb: last.awb, status: "open" });
    expect(await world.client().findNdr("DLV_UNKNOWN")).toBeNull();
    expect(await world.calls()).toHaveLength(2);
  });

  it("keeps the good rows of a page when one row is broken, and counts the broken one", async () => {
    const world = await createWorld({ ndrs: 2 });
    world.tms.addNdr(world.apiKey, { cod_amount: "lots" as unknown as number });
    expect(await world.client().listOpenNdrs(1)).toMatchObject({ ndrs: [{}, {}], unreadable: 1, total: 3 });
  });
});

describe("writing to the TMS", () => {
  it("never sends an unanswered write again by itself", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    world.tms.faults.next("POST", /reattempt/, "error_after");

    const writing = world.client().write(parcel.awb, booking, { idempotencyKey: "k1" });

    await expect(writing).rejects.toMatchObject({ name: "TmsNoAnswer", mayHaveArrived: true });
    expect(world.tms.requests).toHaveLength(1);
  });

  it("does not send a write when there is no time left to hear the answer", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    let marked = false;
    const writing = world.client().write(parcel.awb, booking, {
      idempotencyKey: "k1",
      deadline: Date.now() + 10,
      beforeSend: async () => void (marked = true),
    });

    await expect(writing).rejects.toMatchObject({ detail: "NO_TIME_LEFT", mayHaveArrived: false });
    expect(marked).toBe(false);
    expect(world.tms.requests).toHaveLength(0);
  });

  it("reports when the TMS has answered this key before", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const send = () => world.client().write(parcel.awb, booking, { idempotencyKey: "k1" });

    expect(await send()).toMatchObject({ replayed: false });
    expect(await send()).toMatchObject({ replayed: true, parcel: { nextAttempt: { date: day1 } } });
    expect(world.bookings(parcel)).toBe(1);
  });

  it("logs every call without any personal data", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await world.client().write(
      parcel.awb,
      { action: "address", line1: "Secret Villa", landmark: "Temple", city: "Pune", pincode: "411021" },
      { idempotencyKey: "k1" },
    );

    const calls = await world.calls();
    expect(calls).toMatchObject([{ route: "/v1/shipments/{awb}/address", awb: parcel.awb, outcome: "ok" }]);
    expect(JSON.stringify(calls)).not.toMatch(/Secret|Temple|411021/);
  });
});
