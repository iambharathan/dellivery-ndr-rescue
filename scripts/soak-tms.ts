import { and, asc, eq } from "drizzle-orm";
import { connect } from "@/db/client";
import { shipments, tmsWrites } from "@/db/schema";
import { addDays, isSunday, istDate } from "@/lib/ist";
import { env } from "@/lib/env";
import { TmsNoAnswer } from "@/tms/errors";
import { ensureTenant, tmsFor } from "@/tms/tenants";
import { SLOTS, type WriteIntent } from "@/tms/types";
import { requestWrite } from "@/writes/request";
import { settle } from "@/writes/settle";

/**
 * Books re-attempts in the REAL sandbox and then asks the sandbox how many bookings it has.
 *
 *   pnpm tms:soak 20        20 parcels
 *   LOSE=0.5 pnpm tms:soak  also throw away half of the TMS's replies after they arrive, as if the
 *                           network had lost them. The booking is made, and we never hear about it.
 *
 * Run `pnpm tms:sync` first, so there are parcels to book.
 */
const { DATABASE_URL, TMS_API_KEY } = env();
if (!TMS_API_KEY) throw new Error("Set TMS_API_KEY in .env.local");
const parcelCount = Number(process.argv[2] ?? 20);
const lose = Number(process.env.LOSE ?? 0);

const { db, close } = connect(DATABASE_URL, 10);
const tenant = await ensureTenant(db, { apiKey: TMS_API_KEY, kind: "own", name: "Dellivery pilot" });
const tms = tmsFor(db, tenant);

const today = istDate();
const dates = [1, 2, 3].map((days) => addDays(today, days)).filter((date) => !isSunday(date));
const parcels = await db.query.shipments.findMany({
  where: and(eq(shipments.tenantId, tenant.id), eq(shipments.status, "NDR"), eq(shipments.optedOut, false)),
  orderBy: asc(shipments.awb),
  limit: parcelCount,
});
if (parcels.length < parcelCount) throw new Error("Not enough open parcels. Run: pnpm tms:sync");

let lost = 0;
const send = tms.write.bind(tms);
tms.write = async (...args) => {
  const reply = await send(...args);
  if (Math.random() >= lose) return reply;
  lost += 1;
  throw new TmsNoAnswer("REPLY_THROWN_AWAY", true);
};

const startedAt = Date.now();
const jobs = parcels.map((parcel, i) => {
  const intent: WriteIntent = { action: "reattempt", date: dates[i % dates.length]!, slot: SLOTS[i % 3]! };
  return { parcel, intent };
});
const queue = [...jobs];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { parcel, intent } = job;
      const request = await db.transaction((tx) =>
        requestWrite(tx, { shipmentId: parcel.id, intent, requestedBy: "soak test" }),
      );
      if ("write" in request) await settle({ db, tms }, request.write, { deadline: Date.now() + 180_000 });
    }
  }),
);

// Do not trust our own records: ask the TMS.
const wrong: string[] = [];
for (const { parcel, intent } of jobs) {
  const truth = await tms.getParcel(parcel.awb, { deadline: Date.now() + 180_000 });
  const bookings = truth.timeline.filter((e) => e.event === "REATTEMPT_SCHEDULED").length;
  const rightSlot =
    intent.action === "reattempt" &&
    truth.nextAttempt?.date === intent.date &&
    truth.nextAttempt.slot === intent.slot;
  if (bookings !== 1 || !rightSlot) wrong.push(`${parcel.awb}: ${bookings} bookings, right slot: ${rightSlot}`);
}
const writes = await db.query.tmsWrites.findMany({
  where: and(eq(tmsWrites.tenantId, tenant.id), eq(tmsWrites.requestedBy, "soak test")),
});
const mine = writes.filter((w) => jobs.some((j) => j.parcel.id === w.shipmentId));
const tally = (values: (string | null)[]) =>
  Object.fromEntries([...new Set(values)].map((v) => [v ?? "none", values.filter((x) => x === v).length]));

console.log({
  parcels: jobs.length,
  repliesThrownAway: lost,
  bookedExactlyOnce: jobs.length - wrong.length,
  wrong,
  ourStatus: tally(mine.map((w) => w.status)),
  learnedBy: tally(mine.map((w) => w.confirmedVia)),
  seconds: Math.round((Date.now() - startedAt) / 1000),
});
await close();
if (wrong.length > 0) process.exit(1);
