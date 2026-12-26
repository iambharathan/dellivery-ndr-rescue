import { randomUUID } from "node:crypto";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { Client } from "pg";
import { onTestFinished } from "vitest";
import { connect, type Db } from "@/db/client";
import { shipments, timelineEvents, tmsCalls, tmsWrites, type Shipment } from "@/db/schema";
import { storeNdrs } from "@/ingest/store-ndrs";
import type { TmsTiming } from "@/tms/client";
import type { Lane, TMS_LIMIT } from "@/tms/rate-limiter";
import { ensureTenant, tmsFor } from "@/tms/tenants";
import { tmsNdr, type WriteIntent } from "@/tms/types";
import { requestWrite, type WriteRequest } from "@/writes/request";
import { FakeTms, type FakeTmsOptions } from "../../fake-tms/server";
import { TEMPLATE_DATABASE, TEST_ENV } from "./test-env";

/**
 * Real timing scaled down, so a "30 second hang" takes half a second. Not less: on a busy machine
 * even the fake TMS can need 100 ms to reply, and that must not look like a hang.
 */
export const FAST: TmsTiming = {
  replyTimeoutMs: 500,
  minReplyMs: 50,
  backoffBaseMs: 5,
  backoffMaxMs: 40,
  budgetMs: 20_000,
};
const NO_LIMIT = { windowMs: 60_000, interactive: 1_000_000, background: 1_000_000 };

/** A private copy of the migrated database, removed when the test ends. */
export async function createDatabase(): Promise<Db> {
  const name = `rescue_test_${randomUUID().slice(0, 8)}`;
  const admin = new Client(TEST_ENV.DATABASE_URL);
  await admin.connect();
  await admin.query(`create database "${name}" template "${TEMPLATE_DATABASE}"`);
  const url = new URL(TEST_ENV.DATABASE_URL);
  url.pathname = `/${name}`;
  const { db, close } = connect(url.toString(), 10);
  onTestFinished(async () => {
    await close();
    await admin.query(`drop database if exists "${name}" with (force)`);
    await admin.end();
  });
  return db;
}

export interface WorldOptions {
  /** How many open NDRs the fake TMS starts with. */
  ndrs?: number;
  tms?: FakeTmsOptions;
  timing?: Partial<TmsTiming>;
  limit?: typeof TMS_LIMIT;
}

/**
 * Opens all connections of the pool. Without this, the first of ten "simultaneous" workers is done
 * before the others have even connected, and a race that should happen never does.
 */
export async function warmUp(db: Db): Promise<void> {
  await Promise.all(Array.from({ length: 10 }, () => db.execute(sql`select pg_sleep(0.05)`)));
}

/** A database, a fake TMS and one tenant, wired together like the real app. */
export async function createWorld({ ndrs = 0, tms: tmsOptions, timing, limit = NO_LIMIT }: WorldOptions = {}) {
  const db = await createDatabase();
  const tms = new FakeTms(tmsOptions);
  const baseUrl = await tms.start();
  onTestFinished(() => tms.stop());
  const apiKey = tms.createTenant(ndrs);
  const tenant = await ensureTenant(db, { apiKey, kind: "own", name: "test" });

  const tmsSettings = { addresses: [baseUrl], timing: { ...FAST, ...timing }, limit };
  const client = (lane: Lane = "interactive") => tmsFor(db, tenant, lane, tmsSettings);

  return {
    db,
    tms,
    apiKey,
    tenant,
    baseUrl,
    tmsSettings,
    client,
    deps: { db, tms: client(), backoff: { baseMs: 5, maxMs: 40 } },

    /** A parcel that exists in the fake TMS and in our database. */
    async parcel(): Promise<Shipment> {
      const ndr = tms.addNdr(apiKey);
      const [event] = await storeNdrs(db, tenant.id, [tmsNdr.parse(ndr)], "lookup");
      return (await db.query.shipments.findFirst({ where: eq(shipments.id, event!.shipmentId) }))!;
    },

    request: (parcel: Shipment, intent: WriteIntent): Promise<WriteRequest> =>
      db.transaction((tx) => requestWrite(tx, { shipmentId: parcel.id, intent, requestedBy: "test" })),

    async reload(parcel: Shipment): Promise<Shipment> {
      return (await db.query.shipments.findFirst({ where: eq(shipments.id, parcel.id) }))!;
    },

    writes: (parcel: Shipment) =>
      db.select().from(tmsWrites).where(eq(tmsWrites.shipmentId, parcel.id)).orderBy(asc(tmsWrites.seq)),

    async timeline(parcel: Shipment): Promise<string[]> {
      const rows = await db
        .select({ kind: timelineEvents.kind })
        .from(timelineEvents)
        .where(eq(timelineEvents.shipmentId, parcel.id))
        .orderBy(asc(timelineEvents.id));
      return rows.map((r) => r.kind);
    },

    calls: () => db.select().from(tmsCalls).where(eq(tmsCalls.tenantId, tenant.id)).orderBy(asc(tmsCalls.id)),

    /** What the TMS believes about this parcel: the truth that counts. */
    truth: (parcel: Shipment) => tms.shipment(apiKey, parcel.awb),
    bookings: (parcel: Shipment) => tms.bookings(apiKey, parcel.awb),

    /** As if minutes had passed: leases of dead workers run out and the next tries are due. */
    async minutesLater(): Promise<void> {
      await db
        .update(tmsWrites)
        .set({ leaseUntil: null, nextTryAt: sql`now() - interval '1 second'` })
        .where(and(eq(tmsWrites.tenantId, tenant.id), inArray(tmsWrites.status, ["pending", "unknown"])));
    },
  };
}

export type World = Awaited<ReturnType<typeof createWorld>>;
