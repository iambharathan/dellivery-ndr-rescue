import { randomUUID } from "node:crypto";
import { and, count, eq, inArray } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { tmsWrites, type Shipment } from "@/db/schema";
import { TmsNoAnswer } from "@/tms/errors";
import { SLOTS, type WriteIntent } from "@/tms/types";
import { settle, settleDue } from "@/writes/settle";
import { mulberry32, type Fault } from "../../fake-tms/faults";
import { deliveryDates } from "../support/dates";
import { createWorld, FAST, type World } from "../support/world";

/**
 * The whole promise in one test. Nearly half of all calls go wrong, six workers compete, customers
 * confirm twice, and workers die right after sending. Every parcel must still be booked exactly once.
 */
const FAULTS: Partial<Record<Fault, number>> = {
  error_before: 0.1,
  error_after: 0.14,
  drop_after: 0.08,
  hang_after: 0.05,
  hang_before: 0.04,
  late: 0.04,
};
/** Longer than we wait for a reply, so a late request arrives after we have given up on it. */
const LATE_MS = FAST.replyTimeoutMs + 200;
/** Each seed is a different random disaster. `CHAOS_SEEDS=30 pnpm test chaos` runs thirty. */
const SEEDS = Array.from({ length: Number(process.env.CHAOS_SEEDS ?? 3) }, (_, i) => i + 1);
const PARCELS = 40;
const dates = deliveryDates(3);

function pickBooking(random: () => number): WriteIntent {
  const date = dates[Math.floor(random() * dates.length)]!;
  return { action: "reattempt", date, slot: SLOTS[Math.floor(random() * SLOTS.length)]! };
}

async function openWrites(world: World): Promise<number> {
  const [row] = await world.db
    .select({ n: count() })
    .from(tmsWrites)
    .where(and(eq(tmsWrites.tenantId, world.tenant.id), inArray(tmsWrites.status, ["pending", "unknown"])));
  return row!.n;
}

describe("chaos", () => {
  it.each(SEEDS)("books every parcel exactly once (seed %i)", async (seed) => {
    const world = await createWorld({ tms: { lateMs: LATE_MS } });
    const random = mulberry32(seed);
    const parcels: Shipment[] = [];
    for (let i = 0; i < PARCELS; i++) parcels.push(await world.parcel());
    const wanted = new Map(parcels.map((p) => [p.id, pickBooking(random)]));
    world.tms.faults.randomly(seed, FAULTS);
    world.tms.faults.next("POST", /reattempt/, "turned_away", 2); // Twice we are told to slow down.

    // A worker that is killed the moment the TMS call returns, before it can save anything.
    const dyingClient = () => {
      const tms = world.client();
      const write = tms.write.bind(tms);
      tms.write = async (...args) => {
        await write(...args).catch(() => {});
        throw new Error("server died");
      };
      return tms;
    };

    const confirmations = [...parcels, ...parcels].sort(() => random() - 0.5);
    let deaths = 0;
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        for (let parcel = confirmations.pop(); parcel; parcel = confirmations.pop()) {
          const request = await world.request(parcel, wanted.get(parcel.id)!);
          if (!("write" in request)) continue;
          const tms = random() < 0.2 ? dyingClient() : world.client();
          await settle({ ...world.deps, tms }, request.write, { deadline: Date.now() + 1_500 }).catch(
            (error: Error) => {
              if (error.message !== "server died") throw error;
              deaths += 1;
            },
          );
        }
      }),
    );

    // Then the background sweep, once a minute, with the TMS still misbehaving.
    for (let minute = 0; minute < 30 && (await openWrites(world)) > 0; minute++) {
      await world.minutesLater();
      await settleDue(
        { db: world.db, tmsFor: async () => world.client(), backoff: { baseMs: 5, maxMs: 40 } },
        { deadline: Date.now() + 20_000 },
      );
    }
    world.tms.deliverLate(); // Whatever is still on its way arrives now.

    const writes = await world.db.select().from(tmsWrites);
    const result = {
      bookedOnce: parcels.filter((p) => world.bookings(p) === 1).length,
      rightSlot: parcels.filter((p) => {
        const { date, slot } = wanted.get(p.id) as { date: string; slot: string };
        const booked = world.truth(p).next_attempt;
        return booked?.date === date && booked.slot === slot;
      }).length,
      confirmed: writes.filter((w) => w.status === "confirmed").length,
      rows: writes.length,
    };
    expect(result).toEqual({ bookedOnce: PARCELS, rightSlot: PARCELS, confirmed: PARCELS, rows: PARCELS });

    // And the chaos was real: replies were lost, workers died, and the TMS turned us away.
    expect(writes.filter((w) => w.confirmedVia !== "reply").length).toBeGreaterThan(3);
    expect(deaths).toBeGreaterThan(0);
    expect(world.tms.rateLimited).toBe(2);
  });

  it("control: a client that simply tries again books some parcels twice", async () => {
    // The same faults, without our protection. If this did not double-book, the test above would
    // prove nothing.
    const world = await createWorld({ tms: { lateMs: LATE_MS } });
    const random = mulberry32(1);
    const parcels: Shipment[] = [];
    for (let i = 0; i < PARCELS; i++) parcels.push(await world.parcel());
    world.tms.faults.randomly(1, FAULTS);

    await Promise.all(
      parcels.map(async (parcel) => {
        const intent = pickBooking(random);
        for (;;) {
          try {
            return await world.client().write(parcel.awb, intent, { idempotencyKey: randomUUID() });
          } catch (error) {
            if (!(error instanceof TmsNoAnswer)) throw error;
          }
        }
      }),
    );
    world.tms.deliverLate();

    expect(parcels.filter((p) => world.bookings(p) > 1).length).toBeGreaterThan(3);
  });
});
