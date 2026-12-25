import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { tmsRateWindows } from "@/db/schema";
import { sleep } from "@/lib/sleep";
import { TmsNoAnswer } from "@/tms/errors";
import { PgRateLimiter } from "@/tms/rate-limiter";
import { createWorld, warmUp, type World } from "../support/world";

const SECOND = 1_000;
/** A window that does not end while a test runs, however slow the machine is. */
const DAY = 86_400_000;

const limiter = (world: World, limit: number, windowMs: number) =>
  new PgRateLimiter(world.db, world.tenant.id, limit, windowMs);
/** No time to wait: either there is room now, or it throws. */
const now = () => Date.now() + 1;

describe("the rate limit", () => {
  it("is shared by all workers: 60 calls from 6 of them need three windows of 20", async () => {
    const world = await createWorld();
    await warmUp(world.db);
    await sleep(SECOND - (Date.now() % SECOND)); // Until a new window opens.
    const firstWindow = Math.floor(Date.now() / SECOND);

    await Promise.all(
      Array.from({ length: 6 }, async () => {
        const mine = limiter(world, 20, SECOND);
        for (let i = 0; i < 10; i++) await mine.take(Date.now() + 30_000);
      }),
    );

    expect(Math.floor(Date.now() / SECOND)).toBeGreaterThanOrEqual(firstWindow + 2);
  });

  it("counts every call the client sends, retries included", async () => {
    const world = await createWorld({ limit: { windowMs: DAY, interactive: 3, background: 3 } });
    world.tms.faults.randomly(1, { error_before: 1 });

    await expect(world.client().listOpenNdrs(1)).rejects.toMatchObject({ detail: "RATE_LIMITED" });

    expect(world.tms.requests).toHaveLength(3);
  });

  it("obeys Retry-After when the TMS turns us away anyway, and makes everybody wait", async () => {
    const world = await createWorld({ ndrs: 1 });
    world.tms.faults.next("GET", /ndr/, "turned_away");

    await world.client().listOpenNdrs(1);

    const [refused, served] = await world.calls();
    expect(refused).toMatchObject({ outcome: "rate_limited", detail: "RATE_LIMITED", httpStatus: 429 });
    expect(served).toMatchObject({ outcome: "ok" });
    expect(served!.waitedMs).toBeGreaterThan(900);

    // The pause is kept in the database, so another worker waits as well.
    await limiter(world, 1_000, 60 * SECOND).pause(500);
    expect(await limiter(world, 1_000, 60 * SECOND).take(Date.now() + 30_000)).toBeGreaterThan(400);
  });

  it("keeps room for customers while the feed is being read", async () => {
    const world = await createWorld();
    const [background, interactive] = [limiter(world, 20, DAY), limiter(world, 30, DAY)];

    for (let i = 0; i < 20; i++) await background.take(now());
    await expect(background.take(now())).rejects.toBeInstanceOf(TmsNoAnswer);
    for (let i = 0; i < 10; i++) await interactive.take(now());
    await expect(interactive.take(now())).rejects.toMatchObject({ detail: "RATE_LIMITED", mayHaveArrived: false });
  });

  it("does not let one tenant use up another's allowance", async () => {
    const world = await createWorld();
    const other = await createWorld();
    await limiter(world, 1, DAY).take(now());
    await expect(limiter(other, 1, DAY).take(now())).resolves.toBeGreaterThanOrEqual(0);
    await expect(limiter(world, 1, DAY).take(now())).rejects.toBeInstanceOf(TmsNoAnswer);
  });

  it("keeps a single row per tenant, so nothing has to be cleaned up", async () => {
    const world = await createWorld();
    for (let i = 0; i < 20; i++) await limiter(world, 5, 50).take(Date.now() + 30_000);
    const rows = await world.db.select().from(tmsRateWindows).where(eq(tmsRateWindows.tenantId, world.tenant.id));
    expect(rows).toHaveLength(1);
  });
});
