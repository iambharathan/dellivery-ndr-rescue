import { count, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { feedState, ndrEvents, shipments, timelineEvents } from "@/db/schema";
import { storeNdrs } from "@/ingest/store-ndrs";
import { syncFeed } from "@/ingest/sync-feed";
import type { TmsClient } from "@/tms/client";
import { TmsNoAnswer } from "@/tms/errors";
import { tmsNdr } from "@/tms/types";
import { deliveryDates } from "../support/dates";
import { createWorld, warmUp, type World } from "../support/world";

const [day1] = deliveryDates(1) as [string];
const soon = () => ({ deadline: Date.now() + 30_000 });
const sync = (world: World) =>
  syncFeed({ db: world.db, tms: world.client("background") }, world.tenant.id, soon());
/** A client for which the TMS stops answering as soon as it asks for this page. */
function downAtPage(world: World, down: number): TmsClient {
  const client = world.client("background");
  const listOpenNdrs = client.listOpenNdrs.bind(client);
  client.listOpenNdrs = async (page, options) => {
    if (page === down) throw new TmsNoAnswer("TIMEOUT", true);
    return listOpenNdrs(page, options);
  };
  return client;
}
const stored = async (world: World) =>
  new Set((await world.db.select({ awb: shipments.awb }).from(shipments)).map((s) => s.awb));

describe("reading the feed", () => {
  it("stores every open failed delivery once, and a second run adds nothing", async () => {
    const world = await createWorld({ ndrs: 230 });

    expect(await sync(world)).toMatchObject({ walk: "full", added: 230, complete: true });
    const second = await sync(world);

    // The second run reads only the last page: one call instead of five.
    expect(second).toMatchObject({ walk: "quick", added: 0, pagesRead: 1, complete: true });
    for (const table of [shipments, ndrEvents, timelineEvents]) {
      expect((await world.db.select({ n: count() }).from(table))[0]!.n).toBe(230);
    }
  });

  it("finds new failed deliveries at the end of the list, over several pages", async () => {
    const world = await createWorld({ ndrs: 120 });
    await sync(world);
    for (let i = 0; i < 130; i++) world.tms.addNdr(world.apiKey);

    expect(await sync(world)).toMatchObject({ walk: "quick", added: 130 });
    expect(await stored(world)).toHaveLength(250);
  });

  it("misses nothing when parcels are solved while we are reading", async () => {
    const world = await createWorld({ ndrs: 300 });
    const { ndrs: firstPage } = await world.client().listOpenNdrs(1);
    const all = new Set<string>();
    for (let page = 1; page <= 6; page++) {
      for (const ndr of (await world.client().listOpenNdrs(page)).ndrs) all.add(ndr.awb);
    }

    // After every page we read, ten parcels on page 1 are solved, and the whole list slides.
    const client = world.client("background");
    const listOpenNdrs = client.listOpenNdrs.bind(client);
    const toSolve = firstPage.map((n) => n.awb);
    client.listOpenNdrs = async (page, options) => {
      const result = await listOpenNdrs(page, options);
      for (const awb of toSolve.splice(0, 10)) {
        await world.client().write(awb, { action: "reattempt", date: day1, slot: "evening" }, { idempotencyKey: awb });
      }
      return result;
    };
    await syncFeed({ db: world.db, tms: client }, world.tenant.id, soon());

    const seen = await stored(world);
    const solvedMeanwhile = new Set(firstPage.map((n) => n.awb).filter((awb) => !toSolve.includes(awb)));
    const missed = [...all].filter((awb) => !seen.has(awb) && !solvedMeanwhile.has(awb));
    expect(solvedMeanwhile.size).toBe(50);
    expect(missed).toEqual([]);
  });

  it("continues an interrupted full walk where it stopped", async () => {
    const world = await createWorld({ ndrs: 300 });
    // Page 1 tells us where the end is. Pages 6 and 5 are stored, then the TMS goes down.
    const first = await syncFeed({ db: world.db, tms: downAtPage(world, 4) }, world.tenant.id, soon());
    expect(first).toMatchObject({ walk: "full", complete: false, added: 100 });

    expect(await sync(world)).toMatchObject({ walk: "full", complete: true, pagesRead: 4, added: 200 });
    expect(await stored(world)).toHaveLength(300);
  });

  it("closes the gap when a quick walk was cut short", async () => {
    const world = await createWorld({ ndrs: 100 });
    await sync(world);
    for (let i = 0; i < 120; i++) world.tms.addNdr(world.apiKey);
    // The newest page is stored, then the TMS goes down before we reach the other new ones.
    const cut = await syncFeed({ db: world.db, tms: downAtPage(world, 4) }, world.tenant.id, soon());
    expect(cut).toMatchObject({ walk: "quick", complete: false });

    expect(await sync(world)).toMatchObject({ walk: "full", complete: true });
    expect(await stored(world)).toHaveLength(220);
  });

  it("does not run twice at the same time", async () => {
    const world = await createWorld({ ndrs: 120 });
    await warmUp(world.db);
    const results = await Promise.all([sync(world), sync(world), sync(world)]);
    expect(results.map((r) => r.walk).sort()).toEqual(["full", "skipped", "skipped"]);
    const [state] = await world.db.select().from(feedState);
    expect(state).toMatchObject({ leaseUntil: null, fullWalkNeeded: false });
  });

  it("reads the whole list again once a day, as a safety net", async () => {
    const world = await createWorld({ ndrs: 60 });
    await sync(world);
    await world.db.update(feedState).set({ lastFullWalkAt: new Date(Date.now() - 25 * 3_600_000) });
    expect(await sync(world)).toMatchObject({ walk: "full", added: 0, complete: true });
    expect(await sync(world)).toMatchObject({ walk: "quick" });
  });
});

describe("storing failed deliveries", () => {
  it("survives many workers storing the same rows in different orders", async () => {
    // Many more rows than a page has, so that the workers really are in each other's way.
    const world = await createWorld();
    const ndrs = Array.from({ length: 1_500 }, () => tmsNdr.parse(world.tms.addNdr(world.apiKey)));
    await warmUp(world.db);
    const added = await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        storeNdrs(world.db, world.tenant.id, i % 2 ? ndrs : ndrs.toReversed(), "feed"),
      ),
    );
    expect(added.flat()).toHaveLength(1_500);
  });

  it("treats a second failed attempt as new, and clears the old booking", async () => {
    const world = await createWorld();
    const parcel = await world.parcel();
    await world.db
      .update(shipments)
      .set({ status: "REATTEMPT_SCHEDULED", nextAttemptDate: day1, nextAttemptSlot: "evening" })
      .where(eq(shipments.id, parcel.id));

    const again = world.tms.addNdr(world.apiKey, { awb: parcel.awb, attempt_no: 2 });
    const added = await storeNdrs(world.db, world.tenant.id, [tmsNdr.parse(again)], "feed");

    expect(added).toMatchObject([{ attemptNo: 2, shipmentId: parcel.id }]);
    expect(await world.reload(parcel)).toMatchObject({ status: "NDR", nextAttemptDate: null, nextAttemptSlot: null });
    expect(await world.timeline(parcel)).toEqual(["ndr.received", "ndr.received"]);
  });
});
