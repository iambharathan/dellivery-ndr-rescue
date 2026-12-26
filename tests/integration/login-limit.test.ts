import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { loginFailures } from "@/db/schema";
import { countLoginTry } from "@/ops/login-limit";
import { createDatabase, warmUp } from "../support/world";

const guess = async (db: Awaited<ReturnType<typeof createDatabase>>, source: string, times: number) => {
  let checked = 0;
  for (let i = 0; i < times; i++) if (await countLoginTry(db, source)) checked++;
  return checked;
};

describe("guessing passwords", () => {
  it("stops after ten wrong ones, only for this visitor, and for a quarter of an hour", async () => {
    const db = await createDatabase();
    expect(await guess(db, "a guesser", 25)).toBe(10);
    expect(await guess(db, "a reviewer", 1)).toBe(1);

    await db.update(loginFailures).set({ at: sql`${loginFailures.at} - interval '14 minutes'` });
    expect(await guess(db, "a guesser", 1)).toBe(0);
    await db.update(loginFailures).set({ at: sql`${loginFailures.at} - interval '2 minutes'` });
    expect(await guess(db, "a guesser", 1)).toBe(1);
  });

  it("does not help to send them all at the same moment", async () => {
    const db = await createDatabase();
    await warmUp(db);
    const tries = await Promise.all(Array.from({ length: 60 }, () => countLoginTry(db, "a guesser")));
    expect(tries.filter(Boolean).length).toBeLessThanOrEqual(10);
    // Refused tries are not counted, so there is always a way back in.
    expect(await db.$count(loginFailures)).toBeLessThanOrEqual(10);
  });

  it("does not help to sign in with the public login in between", async () => {
    const db = await createDatabase();
    expect(await guess(db, "a guesser", 9)).toBe(9);
    for (let i = 0; i < 5; i++) await (await countLoginTry(db, "a guesser"))!.wasRight();
    expect(await guess(db, "a guesser", 5)).toBe(1);
  });

  it("never counts the right password", async () => {
    const db = await createDatabase();
    for (let i = 0; i < 30; i++) await (await countLoginTry(db, "the ops team"))!.wasRight();
    expect(await db.$count(loginFailures)).toBe(0);
  });
});
