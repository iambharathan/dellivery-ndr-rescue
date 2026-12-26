import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { shipments, tmsWrites, type Shipment } from "@/db/schema";
import { TRIES_IN_A_ROW } from "@/tms/client";
import { TmsNoAnswer, TmsRejected } from "@/tms/errors";
import { ensureTenant, tmsFor } from "@/tms/tenants";
import type { WriteIntent } from "@/tms/types";
import { idempotencyKey } from "@/writes/intent";
import { settle, settleDue } from "@/writes/settle";
import type { Fault } from "../../fake-tms/faults";
import { deliveryDates, nextSunday } from "../support/dates";
import { createWorld, warmUp, type World } from "../support/world";

const [day1, day2] = deliveryDates(2) as [string, string];
const book = (date: string, slot: "morning" | "afternoon" | "evening"): WriteIntent => ({
  action: "reattempt",
  date,
  slot,
});
const REATTEMPT = /\/reattempt$/;

/** What the app does when a customer confirms: save, then send until it is certain. */
async function confirmed(world: World, parcel: Awaited<ReturnType<World["parcel"]>>, intent: WriteIntent) {
  const request = await world.request(parcel, intent);
  if (request.kind !== "saved") throw new Error(`Expected a new write, got ${request.kind}`);
  return settle(world.deps, request.write, { deadline: Date.now() + 8_000 });
}

describe("booking a re-attempt", () => {
  it("sends it once, and records the result everywhere", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();

    const write = await confirmed(world, parcel, book(day1, "evening"));

    expect(write).toMatchObject({ status: "confirmed", confirmedVia: "reply", sends: 1, leaseUntil: null });
    expect(world.bookings(parcel)).toBe(1);
    expect(world.truth(parcel).next_attempt).toEqual({ date: day1, slot: "evening" });
    expect(await world.reload(parcel)).toMatchObject({
      status: "REATTEMPT_SCHEDULED",
      nextAttemptDate: day1,
      nextAttemptSlot: "evening",
    });
    expect(await world.timeline(parcel)).toEqual(["ndr.received", "write.saved", "write.confirmed"]);
  });

  it.each<Fault>(["error_after", "drop_after", "hang_after"])(
    "books once when the TMS does it but the reply is lost (%s)",
    async (fault) => {
      const world = await createWorld();
      const parcel = await world.parcel();
      world.tms.faults.next("POST", REATTEMPT, fault);

      const write = await confirmed(world, parcel, book(day1, "evening"));

      // We looked at the parcel, saw the booking, and did not send it again.
      expect(write).toMatchObject({ status: "confirmed", confirmedVia: "read_back", sends: 1 });
      expect(world.bookings(parcel)).toBe(1);
    },
  );

  it.each<Fault>(["error_before", "hang_before"])(
    "sends it again when the TMS did not do it (%s)",
    async (fault) => {
      const world = await createWorld();
      const parcel = await world.parcel();
      world.tms.faults.next("POST", REATTEMPT, fault);

      const write = await confirmed(world, parcel, book(day1, "evening"));

      expect(write).toMatchObject({ status: "confirmed", confirmedVia: "reply", sends: 2 });
      expect(world.bookings(parcel)).toBe(1);
    },
  );

  it("books once when our first request arrives after we have already sent a second one", async () => {
    // Looking at the parcel cannot help here: the booking is not there yet. The key saves us.
    const world = await createWorld({ tms: { lateMs: 600_000 } });
    const parcel = await world.parcel();
    world.tms.faults.next("POST", REATTEMPT, "late");

    const write = await confirmed(world, parcel, book(day1, "evening"));
    expect(world.tms.deliverLate()).toBe(1);

    expect(write).toMatchObject({ status: "confirmed", sends: 2 });
    expect(world.tms.requests.filter((r) => r.method === "POST")).toHaveLength(2);
    expect(world.bookings(parcel)).toBe(1);
  });

  it("books once even if the TMS loses the key together with the reply", async () => {
    // The key cannot help here: the TMS has forgotten it. Looking at the parcel saves us.
    const world = await createWorld({ tms: { forgetsKeyOnLostReply: true } });
    const parcel = await world.parcel();
    world.tms.faults.next("POST", REATTEMPT, "error_after");

    const write = await confirmed(world, parcel, book(day1, "evening"));

    expect(write).toMatchObject({ status: "confirmed", confirmedVia: "read_back" });
    expect(world.bookings(parcel)).toBe(1);
  });

  it("notices when the TMS answers with an earlier result instead of doing the work", async () => {
    const world = await createWorld();
    const [mine, other] = [await world.parcel(), await world.parcel()];
    // Another program has used our key, on another parcel. The TMS will say OK and do nothing.
    const key = idempotencyKey(mine.awb, book(day1, "evening"), 1);
    await world.client().write(other.awb, book(day1, "evening"), { idempotencyKey: key });

    const write = await confirmed(world, mine, book(day1, "evening"));

    expect(write).toMatchObject({ status: "needs_human", errorCode: "REPLY_DOES_NOT_MATCH" });
    expect(world.bookings(mine)).toBe(0);
    expect(await world.reload(mine)).toMatchObject({ status: "NDR", nextAttemptDate: null });
  });
});

describe("when the customer says yes twice, or changes their mind", () => {
  it("makes one booking from ten confirmations at the same moment", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await warmUp(world.db);

    const results = await Promise.all(
      Array.from({ length: 10 }, async () => {
        const request = await world.request(parcel, book(day1, "evening"));
        if (!("write" in request)) return request.kind;
        return (await settle(world.deps, request.write, { deadline: Date.now() + 8_000 })).status;
      }),
    );

    expect(results.every((r) => r === "confirmed" || r === "already_done")).toBe(true);
    expect(await world.writes(parcel)).toHaveLength(1);
    expect(world.tms.requests.filter((r) => r.method === "POST")).toHaveLength(1);
    expect(world.bookings(parcel)).toBe(1);
  });

  it("sends nothing when the parcel is already booked for that slot", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await confirmed(world, parcel, book(day1, "evening"));

    expect(await world.request(parcel, book(day1, "evening"))).toEqual({ kind: "already_done" });
    expect(world.bookings(parcel)).toBe(1);
  });

  it("follows morning, evening, then morning again", async () => {
    // With a key made only of parcel and slot, the TMS would treat the third as a repeat of the
    // first, say OK, and leave the parcel booked for the evening.
    const world = await createWorld();
    const parcel = await world.parcel();

    await confirmed(world, parcel, book(day1, "morning"));
    await confirmed(world, parcel, book(day1, "evening"));
    const third = await confirmed(world, parcel, book(day1, "morning"));

    expect(third).toMatchObject({ status: "confirmed", confirmedVia: "reply" });
    expect(world.truth(parcel).next_attempt).toEqual({ date: day1, slot: "morning" });
  });

  it("does not accept a new slot while the first one is still uncertain", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const first = await world.request(parcel, book(day1, "morning"));

    const second = await world.request(parcel, book(day1, "evening"));

    expect(first.kind).toBe("saved");
    expect(second).toMatchObject({ kind: "blocked", write: { payload: { slot: "morning" } } });
  });

  it("has the database refuse a second open booking, even if the code forgets to check", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await world.request(parcel, book(day1, "morning"));

    const cheat = world.db.insert(tmsWrites).values({
      tenantId: world.tenant.id,
      shipmentId: parcel.id,
      action: "reattempt",
      payload: book(day1, "evening"),
      idempotencyKey: "some-other-key",
      requestedBy: "a bug",
    });

    await expect(cheat).rejects.toMatchObject({ cause: { constraint: "tms_writes_one_open_per_action" } });
  });
});

describe("when our server dies", () => {
  const sweep = (world: World, options: { limit?: number; shareMs?: number } = {}) =>
    settleDue(
      { db: world.db, tmsFor: async () => world.client(), backoff: { baseMs: 5, maxMs: 40 } },
      { deadline: Date.now() + 20_000, ...options },
    );
  const firstInLine = (world: World, parcel: Shipment) =>
    world.db
      .update(tmsWrites)
      .set({ nextTryAt: sql`now() - interval '1 hour'` })
      .where(eq(tmsWrites.shipmentId, parcel.id));

  it("sends a write that was saved but never sent", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await world.request(parcel, book(day1, "evening"));

    expect(await sweep(world)).toBe(0); // Too early: whoever saved it is probably sending it.
    await world.minutesLater();
    expect(await sweep(world)).toBe(1);
    expect(world.bookings(parcel)).toBe(1);
  });

  it("does not let one stuck parcel hold up the others", async () => {
    const world = await createWorld();
    const [stuck, healthy] = [await world.parcel(), await world.parcel()];
    await world.request(stuck, book(day1, "evening"));
    await world.request(healthy, book(day1, "evening"));
    for (const method of ["GET", "POST"] as const) {
      world.tms.faults.next(method, new RegExp(stuck.awb), "hang_before", 1_000);
    }
    await world.minutesLater();
    await firstInLine(world, stuck);

    await sweep(world, { shareMs: 1_000 });

    expect(world.bookings(healthy)).toBe(1);
    expect(await world.writes(stuck)).toMatchObject([{ status: "unknown", errorCode: "TIMEOUT" }]);
  });

  it("does not let one failing parcel use up the calls of the others", async () => {
    const world = await createWorld({ limit: { windowMs: 1e12, interactive: 6, background: 6 } });
    const [failing, healthy] = [await world.parcel(), await world.parcel()];
    await world.request(failing, book(day1, "evening"));
    await world.request(healthy, book(day1, "evening"));
    world.tms.faults.next("POST", new RegExp(failing.awb), "error_before", 1_000);
    await world.minutesLater();
    await firstInLine(world, failing);

    await sweep(world);

    expect(world.bookings(healthy)).toBe(1);
    expect(await world.writes(failing)).toMatchObject([{ status: "unknown", errorCode: "INTERNAL", sends: 1 }]);
  });

  it("lets the oldest change decide when a parcel is due, and then sends all of them in order", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await world.request(parcel, { action: "prepaid" });
    await world.request(parcel, book(day1, "evening"));
    world.tms.faults.next("POST", /payment-mode/, "error_before", 1_000);
    await world.minutesLater();
    expect(await sweep(world)).toBe(0);
    const callsSoFar = world.tms.requests.length;

    // The booking has waited long enough, but the payment before it has just had its try.
    await sweep(world);
    expect(world.tms.requests).toHaveLength(callsSoFar);

    world.tms.faults.clear();
    await world.minutesLater();
    expect(await sweep(world)).toBe(2);
    expect(await world.writes(parcel)).toMatchObject([
      { action: "prepaid", status: "confirmed" },
      { action: "reattempt", status: "confirmed" },
    ]);
  });

  it("does not let one broken write stop the sweep", async () => {
    const world = await createWorld();
    const [broken, healthy] = [await world.parcel(), await world.parcel()];
    await world.request(broken, book(day1, "evening"));
    await world.request(healthy, book(day1, "evening"));
    await world.minutesLater();
    await firstInLine(world, broken);

    let asked = 0;
    const tmsFor = async () => {
      asked += 1;
      if (asked === 1) throw new Error("cannot decrypt the API key");
      return world.client();
    };
    await settleDue({ ...world.deps, tmsFor }, { deadline: Date.now() + 20_000 });

    expect(world.bookings(healthy)).toBe(1);
    const [write] = await world.writes(broken);
    expect(write).toMatchObject({ status: "pending", errorCode: "SWEEP_FAILED" });
    expect(write!.nextTryAt.getTime()).toBeGreaterThan(Date.now()); // It went to the back of the line.
  });

  it.each([0, 1])("does not call a person for a change that got no turn in this round (sent %i times before)", async (sends) => {
    // The job stood still for a night. Now many changes wait, and only one may go out in this window.
    const world = await createWorld({ limit: { windowMs: 1e12, interactive: 1, background: 1 } });
    const [first, second] = [await world.parcel(), await world.parcel()];
    await world.request(first, book(day1, "evening"));
    await world.request(second, book(day1, "evening"));
    await world.db.update(tmsWrites).set({ createdAt: sql`now() - interval '7 hours'` });
    const status = sends ? "unknown" : "pending";
    await world.db.update(tmsWrites).set({ sends, status }).where(eq(tmsWrites.shipmentId, second.id));
    await world.minutesLater();
    await firstInLine(world, first);

    await sweep(world, { shareMs: 300 });

    expect(world.bookings(first)).toBe(1);
    const [write] = await world.writes(second);
    expect(write).toMatchObject({ status, sends });
    expect(write!.nextTryAt.getTime()).toBeLessThan(Date.now()); // It keeps its place in the line.
  });

  it("serves the one that has waited longest first", async () => {
    const world = await createWorld();
    const [earlier, later] = [await world.parcel(), await world.parcel()];
    await world.request(earlier, book(day1, "evening"));
    await world.request(later, book(day1, "evening"));
    await world.minutesLater();
    await firstInLine(world, later);

    await sweep(world, { limit: 1 });

    expect([world.bookings(earlier), world.bookings(later)]).toEqual([0, 1]);
  });

  it("does not book again when it died after sending, before saving the answer", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);

    // The TMS does it, and at that moment our process is gone.
    const dying = world.client();
    const write = dying.write.bind(dying);
    dying.write = async (...args) => {
      await write(...args);
      throw new Error("server died");
    };
    await expect(settle({ ...world.deps, tms: dying }, request.write)).rejects.toThrow("server died");
    expect((await world.writes(parcel))[0]).toMatchObject({ status: "unknown", sends: 1 });

    await world.minutesLater();
    expect(await sweep(world)).toBe(1);
    expect(await world.writes(parcel)).toMatchObject([{ status: "confirmed", confirmedVia: "read_back", sends: 1 }]);
    expect(world.bookings(parcel)).toBe(1);
  });

  it.each([
    { when: "it is about to send", answer: null, budgetMs: 20_000 },
    { when: "the TMS refuses it", answer: new TmsRejected(422, "BAD_DATE", "too late"), budgetMs: 20_000 },
    { when: "it gets no answer", answer: new TmsNoAnswer("TIMEOUT", false), budgetMs: 1_000 },
  ])("a worker that slept through its lease changes nothing when $when", async ({ answer, budgetMs }) => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);

    const sleepy = world.client();
    const write = sleepy.write.bind(sleepy);
    sleepy.write = async (...args) => {
      await world.minutesLater();
      await settle(world.deps, request.write); // Another worker takes over and finishes it.
      if (answer) throw answer;
      return write(...args);
    };
    const late = await settle({ ...world.deps, tms: sleepy }, request.write, { deadline: Date.now() + budgetMs });

    expect(late).toMatchObject({ status: "confirmed", errorCode: null, sends: 1 });
    expect(world.tms.requests.filter((r) => r.method === "POST")).toHaveLength(1);
    expect(await world.timeline(parcel)).toEqual(["ndr.received", "write.saved", "write.confirmed"]);
  });

  it("lets a second worker wait for the first one's result", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);
    world.tms.faults.next("POST", REATTEMPT, "hang_after");

    const both = await Promise.all([1, 2].map(() => settle(world.deps, request.write)));

    expect(both).toMatchObject([{ status: "confirmed" }, { status: "confirmed" }]);
    expect(world.tms.requests.filter((r) => r.method === "POST")).toHaveLength(1);
    expect(world.bookings(parcel)).toBe(1);
  });
});

describe("when the TMS is down for longer than we can wait", () => {
  it("keeps the write open, says so once on the timeline, and finishes it later", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);
    world.tms.faults.randomly(1, { error_before: 1 });

    for (let round = 0; round < 2; round++) {
      const write = await settle(world.deps, request.write, { deadline: Date.now() + 1_000 });
      expect(write).toMatchObject({ status: "unknown", errorCode: "INTERNAL", leaseUntil: null });
      await world.minutesLater();
    }

    world.tms.faults.clear();
    const write = await settle(world.deps, request.write);
    expect(write).toMatchObject({ status: "confirmed", errorCode: null });
    expect(world.bookings(parcel)).toBe(1);
    expect(await world.timeline(parcel)).toEqual([
      "ndr.received",
      "write.saved",
      "write.unconfirmed",
      "write.confirmed",
    ]);
  });

  it("stops after ten tries: the customer hears the truth, and other parcels get their calls", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);
    // What the real sandbox did for hours on 26 December: a 500 for every change, while reading worked.
    world.tms.faults.randomly(1, { error_before: 1 }, { onlyWrites: true });

    const write = await settle(world.deps, request.write, { deadline: Date.now() + 60_000 });
    expect(write).toMatchObject({ status: "unknown", errorCode: "INTERNAL", sends: TRIES_IN_A_ROW, leaseUntil: null });

    // As soon as the TMS works again, the background job brings it to an end.
    world.tms.faults.clear();
    await world.minutesLater();
    const jobDeps = { db: world.db, tmsFor: async () => world.client() };
    expect(await settleDue(jobDeps, { deadline: Date.now() + 20_000 })).toBe(1);
    expect(world.bookings(parcel)).toBe(1);
  });

  it("looks one last time before it says that the TMS has not confirmed", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    world.tms.faults.next("POST", REATTEMPT, "error_before", TRIES_IN_A_ROW - 1);
    world.tms.faults.next("POST", REATTEMPT, "error_after");

    const write = await confirmed(world, parcel, book(day1, "evening"));

    expect(write).toMatchObject({ status: "confirmed", confirmedVia: "read_back", sends: TRIES_IN_A_ROW });
    expect(world.bookings(parcel)).toBe(1);
  });

  it("stops at once when not even looking works", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);
    world.tms.faults.randomly(1, { error_before: 1 });

    const write = await settle(world.deps, request.write, { deadline: Date.now() + 60_000 });

    expect(write).toMatchObject({ status: "unknown", errorCode: "INTERNAL", sends: 1, leaseUntil: null });
    expect(world.tms.requests.filter(({ method }) => method === "GET")).toHaveLength(TRIES_IN_A_ROW);
  });

  it("asks a person after six hours without an answer", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);
    await world.db.update(tmsWrites).set({ createdAt: sql`now() - interval '7 hours'` });
    world.tms.faults.randomly(1, { error_before: 1 });

    const write = await settle(world.deps, request.write, { deadline: Date.now() + 200 });

    expect(write).toMatchObject({ status: "needs_human", errorCode: "NO_ANSWER" });
    // Nobody can book this parcel again until the person has looked at it.
    expect(await world.request(parcel, book(day2, "morning"))).toMatchObject({ kind: "blocked" });
    expect(await world.request(parcel, { action: "prepaid" })).toMatchObject({ kind: "blocked" });
  });
});

describe("when the TMS says no", () => {
  it("records the reason, does not try again, and allows a corrected request", async () => {
    const world = await createWorld({ tms: { now: () => new Date(`${nextSunday()}T00:00:00Z`) } });
    const parcel = await world.parcel();

    const refused = await confirmed(world, parcel, book(nextSunday(), "morning"));
    expect(refused).toMatchObject({ status: "rejected", errorCode: "SUNDAY", sends: 1 });

    const monday = new Date(Date.parse(nextSunday()) + 86_400_000).toISOString().slice(0, 10);
    expect(await confirmed(world, parcel, book(monday, "morning"))).toMatchObject({ status: "confirmed" });
    expect(world.bookings(parcel)).toBe(1);
  });

  it("does not send the courier to the old door when the address fix was refused", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const address: WriteIntent = {
      action: "address",
      line1: "12, MG Road",
      landmark: "Metro",
      city: "Bengaluru",
      pincode: "560001", // Real, but the TMS does not deliver there.
    };
    const first = await world.request(parcel, address);
    await world.request(parcel, book(day1, "evening"));
    await world.request(parcel, { action: "opt_out" });
    if (first.kind !== "saved") throw new Error(first.kind);

    await settle(world.deps, first.write);
    const [, , optOut] = await world.writes(parcel);
    await settle(world.deps, optOut!);

    expect(await world.writes(parcel)).toMatchObject([
      { action: "address", status: "rejected", errorCode: "NOT_SERVICEABLE" },
      { action: "reattempt", status: "rejected", errorCode: "EARLIER_CHANGE_FAILED", sends: 0 },
      { action: "opt_out", status: "confirmed" }, // STOP always gets through.
    ]);
    expect(world.bookings(parcel)).toBe(0);
    expect(world.truth(parcel).opted_out).toBe(true);
  });

  it("asks a person when our API key stops working, instead of blaming the customer's slot", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const request = await world.request(parcel, book(day1, "evening"));
    if (request.kind !== "saved") throw new Error(request.kind);
    const revoked = await ensureTenant(world.db, { apiKey: "revoked", kind: "own", name: "revoked key" });
    const tms = tmsFor(world.db, revoked, "interactive", world.tmsSettings);

    expect(await settle({ ...world.deps, tms }, request.write)).toMatchObject({
      status: "needs_human",
      errorCode: "UNAUTHORIZED",
    });
  });
});

describe("the other changes", () => {
  const address: WriteIntent = {
    action: "address",
    line1: "B-12, 2nd Floor, MG Road",
    landmark: "near Metro station",
    city: "Bengaluru",
    pincode: "560038",
  };

  it.each<[string, WriteIntent, object]>([
    ["address", address, { status: "NDR", addressLine1: "B-12, 2nd Floor, MG Road", pincode: "560038" }],
    ["prepaid", { action: "prepaid" }, { status: "NDR", paymentMode: "PREPAID_PENDING" }],
    ["rto", { action: "rto", reason: "Customer did not order it" }, { status: "RTO_CONFIRMED" }],
    ["opt_out", { action: "opt_out" }, { optedOut: true }],
  ])("survives a lost reply for %s, and does it once", async (_name, intent, expected) => {
    const world = await createWorld();
    const parcel = await world.parcel();
    const before = world.truth(parcel).timeline.length;
    world.tms.faults.next("POST", /./, "error_after");

    expect(await confirmed(world, parcel, intent)).toMatchObject({
      status: "confirmed",
      confirmedVia: "read_back",
    });

    expect(world.truth(parcel).timeline).toHaveLength(before + 1);
    expect(await world.reload(parcel)).toMatchObject(expected);
  });

  it("sends changes to one parcel in the order they were agreed", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await world.request(parcel, address);
    const booking = await world.request(parcel, book(day1, "evening"));
    if (booking.kind !== "saved") throw new Error(booking.kind);

    await settle(world.deps, booking.write);

    expect(world.truth(parcel).timeline.map((e) => e.event)).toEqual([
      "DELIVERY_FAILED",
      "ADDRESS_UPDATED",
      "REATTEMPT_SCHEDULED",
    ]);
  });

  it("shows no delivery slot on a parcel that goes back, although the TMS still lists the old one", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await confirmed(world, parcel, book(day1, "evening"));
    await confirmed(world, parcel, { action: "rto", reason: "Customer refused" });

    expect(world.truth(parcel)).toMatchObject({ status: "RTO_CONFIRMED", next_attempt: { date: day1 } });
    expect(await world.reload(parcel)).toMatchObject({
      status: "RTO_CONFIRMED",
      nextAttemptDate: null,
      nextAttemptSlot: null,
    });
  });

  it("refuses to book after an opt-out or a confirmed return", async () => {
    const world = await createWorld();
    const [optedOut, returning] = [await world.parcel(), await world.parcel()];
    await confirmed(world, optedOut, { action: "opt_out" });
    await confirmed(world, returning, { action: "rto", reason: "Customer refused" });

    expect(await world.request(optedOut, book(day1, "evening"))).toEqual({ kind: "refused", reason: "OPTED_OUT" });
    expect(await world.request(returning, book(day1, "evening"))).toEqual({ kind: "refused", reason: "RETURNING" });
  });

  it("rejects a malformed change before it is saved", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await expect(world.request(parcel, { ...address, pincode: "56003" } as WriteIntent)).rejects.toThrow();
    expect(await world.db.select().from(tmsWrites).where(eq(tmsWrites.shipmentId, parcel.id))).toEqual([]);
    expect(await world.db.select().from(shipments)).toHaveLength(1);
  });
});
