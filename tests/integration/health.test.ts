import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { saveRun } from "@/chat/job-runs";
import { pulse } from "@/chat/pulse";
import { sweepHook } from "@/chat/sweep";
import { connect } from "@/db/client";
import { aiCalls, jobRuns, PAUSED, tmsCalls, tmsWrites } from "@/db/schema";
import { checkHealth, countLastDay, healthHook } from "@/ops/health";
import { createChatWorld, type TestChat } from "../support/chat";

const ALL = { hasScheduler: true, hasTmsKey: true, hasAiKey: true };
const NOTHING = { settled: 0, reported: 0, silenced: 0, released: 0, hung_up: 0, started: 0, reminded: 0, handed_over: 0 };

async function createHealth() {
  const world = await createChatWorld();
  const { db } = world;
  const ago = (minutes: number) => sql`now() - ${minutes} * interval '1 minute'`;
  return {
    ...world,
    ago,
    check: (parts: Partial<typeof ALL> = {}) => checkHealth(db, { ...ALL, ...parts }),
    /** The job finished its work so many minutes ago. */
    async jobRan(minutes = 0, done: Partial<typeof NOTHING> = {}) {
      await db.insert(jobRuns).values({ tookMs: 1200, done: { ...NOTHING, ...done }, at: ago(minutes) });
    },
    async aiSaid(chat: TestChat, ...outcomes: string[]) {
      const [message] = await chat.messages();
      const call = { conversationId: chat.conversationId, messageId: message!.id, tenantId: world.tenant.id, model: "test", prompt: "masked" };
      for (const outcome of outcomes) {
        await db.insert(aiCalls).values({ ...call, outcome, inputTokens: 1, cachedTokens: 0, outputTokens: 1, costUsd: 0, latencyMs: 1500 });
      }
    },
  };
}

describe("the health of the parts", () => {
  it("has nothing to say when everything works", async () => {
    const { check, jobRan, start } = await createHealth();
    await jobRan();
    await (await start()).say("yes");
    expect(await check()).toEqual({ alarms: [], notes: [] });
  });

  it("raises the alarm when the background job has stopped, and the open pages notice it", async () => {
    const { db, check, jobRan, ago } = await createHealth();
    expect((await check()).alarms).toEqual([expect.stringContaining("has not run yet")]);
    await jobRan(4);
    expect((await check()).alarms).toEqual([]);
    const before = await pulse(db);

    await db.update(jobRuns).set({ at: ago(12) });
    expect((await check()).alarms).toEqual([expect.stringContaining("has not run for 12 min")]);
    expect(await pulse(db)).not.toBe(before);
    // On a computer without the scheduler it cannot be late.
    expect(await check({ hasScheduler: false })).toEqual({ alarms: [], notes: [expect.stringContaining("switched off here")] });
  });

  it("raises the alarm when the TMS is silent, and takes it back with the first answer", async () => {
    const { check, jobRan, start, tms, client, db } = await createHealth();
    await jobRan();
    const chat = await start();
    tms.faults.randomly(1, { error_before: 1 });
    await chat.say("yes", { withinMs: 1000 });
    await expect(client().getParcel(chat.awb, { deadline: Date.now() + 500 })).rejects.toThrow();
    expect((await countLastDay(db)).unanswered).toBeGreaterThanOrEqual(10);
    expect((await check()).alarms).toEqual([expect.stringContaining("The TMS has not answered our last 10 calls")]);

    tms.faults.randomly(1, {});
    await client().getParcel(chat.awb);
    expect((await check()).alarms).toEqual([]);
  });

  it("raises the alarm when the TMS answers our questions, but saves nothing", async () => {
    const { check, jobRan, start, tms, client } = await createHealth();
    await jobRan();
    const chat = await start();
    tms.faults.randomly(1, { error_before: 1 }, { onlyWrites: true });
    await chat.say("yes", { withinMs: 1500 });
    for (let i = 0; i < 12; i++) await client().getParcel(chat.awb);
    expect((await check()).alarms).toEqual([expect.stringContaining("our last 10 attempts to change something have failed")]);

    tms.faults.randomly(1, {});
    await client().write(chat.awb, { action: "prepaid" }, { idempotencyKey: "one-that-works" });
    expect((await check()).alarms).toEqual([]);
  });

  it("keeps the alarm for as long as somebody goes on trying in vain", async () => {
    const { db, check, jobRan, tenant, ago } = await createHealth();
    await jobRan();
    const call = { tenantId: tenant.id, route: "/v1/shipments/{awb}/reattempt", attempt: 1, latencyMs: 90, waitedMs: 0 };
    // After the first minutes the job tries only once in ten minutes, so ten failures take a while.
    for (const minutes of [95, 85, 75, 65, 55, 45, 35, 25, 15, 5]) {
      await db.insert(tmsCalls).values({ ...call, method: "POST", outcome: "no_answer", httpStatus: 500, detail: "INTERNAL", at: ago(minutes) });
    }
    await db.insert(tmsCalls).values({ ...call, method: "GET", outcome: "ok", httpStatus: 200 });
    expect((await check()).alarms).toEqual([expect.stringContaining("our last 10 attempts to change something have failed")]);

    // Nobody has tried for a while, so nobody knows.
    await db.update(tmsCalls).set({ at: sql`${tmsCalls.at} - interval '11 minutes'` });
    expect((await check()).alarms).toEqual([]);
  });

  it("raises the alarm when changes wait too long, or when the TMS refuses our own key", async () => {
    const { db, check, jobRan, start, tms, tenant, ago } = await createHealth();
    await jobRan();
    const chat = await start();
    tms.faults.randomly(1, { hang_before: 1 });
    await chat.say("yes", { withinMs: 300 });
    expect((await check()).alarms).toEqual([]);
    await db.update(tmsWrites).set({ createdAt: ago(31) });
    expect((await check()).alarms).toEqual([expect.stringContaining("One change has been waiting for the TMS")]);
    await db.update(tmsWrites).set({ status: "confirmed" });

    const refused = { tenantId: tenant.id, method: "GET", route: "/v1/ndr", attempt: 1, latencyMs: 20, waitedMs: 0 };
    await db.insert(tmsCalls).values({ ...refused, outcome: "rejected", httpStatus: 401, detail: "UNAUTHORIZED" });
    expect((await check()).alarms).toEqual([expect.stringContaining("does not accept our key")]);
    expect((await check({ hasTmsKey: false })).alarms).toEqual([]);
  });

  it("only takes a note when the AI is away, because the agent can work without it", async () => {
    const { check, jobRan, start, aiSaid } = await createHealth();
    await jobRan();
    const chat = await start();
    await aiSaid(chat, "429 credit_balance_exhausted", PAUSED, "429 credit_balance_exhausted", PAUSED);
    expect(await check()).toEqual({ alarms: [], notes: [] });
    await aiSaid(chat, "429 credit_balance_exhausted", PAUSED);
    expect(await check()).toEqual({ alarms: [], notes: [expect.stringContaining("the account has no credit left")] });
    await aiSaid(chat, "answered");
    expect(await check()).toEqual({ alarms: [], notes: [] });
    expect((await check({ hasAiKey: false, hasTmsKey: false })).notes).toHaveLength(2);
  });

  it("counts what the parts have done in the last 24 hours", async () => {
    const { db, jobRan, start, tms, aiSaid } = await createHealth();
    await jobRan(25 * 60, { started: 100 });
    await jobRan(2, { started: 3, reminded: 1 });
    await jobRan(1, { started: 2, settled: 1, hung_up: 1 });
    tms.faults.next("POST", /reattempt/, "drop_after");
    const chat = await start();
    await chat.say("yes");
    await aiSaid(chat, "answered", PAUSED, "429 credit_balance_exhausted");
    const day = await countLastDay(db);
    expect(day).toMatchObject({ runs: 2, run_ms: 1200, started: 5, reminded: 1, settled: 1, hung_up: 1, handed_over: 0 });
    expect(day).toMatchObject({ changes: 1, found: 1, waiting: 0, unanswered: 1, asked: 2, read: 1, read_ms: 1500 });
    expect(day.last_run_ms_ago).toBeGreaterThan(59_000);
    expect(day.last_run_ms_ago).toBeLessThan(120_000);
  });
});

describe("the heartbeat of the background job", () => {
  it("is left by every run that comes to its end, and kept for two days", async () => {
    const { db, chatDeps, jobRan } = await createHealth();
    await jobRan(3 * 24 * 60);
    const request = new Request("http://app/api/cron/sweep", { method: "POST", headers: { authorization: "Bearer a-secret" } });
    const response = await sweepHook({ ...chatDeps, secret: "a-secret", waitMinutes: 120 }, request);
    const runs = await db.select().from(jobRuns);
    expect(runs).toHaveLength(1);
    expect(runs[0]).toMatchObject({ done: await response.json(), at: expect.any(Date) });
  });
});

describe("the address for uptime services", () => {
  const settings = { hasScheduler: true, version: "abc1234" };
  const ask = async (db: Parameters<typeof healthHook>[0], given = settings) => {
    const response = await healthHook(db, given);
    return { status: response.status, body: await response.json() };
  };

  it("answers 200 while the job runs, and 503 when it has stopped", async () => {
    const { db, ago } = await createHealth();
    expect(await ask(db)).toMatchObject({ status: 503, body: { ok: false, database: "ok", job: "stopped", job_seconds_ago: null } });
    await saveRun(db, { tookMs: 900, done: NOTHING });
    expect(await ask(db)).toMatchObject({ status: 200, body: { ok: true, job: "ok", job_seconds_ago: 0, version: "abc1234" } });
    await db.update(jobRuns).set({ at: ago(6) }).where(eq(jobRuns.tookMs, 900));
    expect(await ask(db)).toMatchObject({ status: 503, body: { ok: false, job: "stopped", job_seconds_ago: 360 } });
    expect(await ask(db, { ...settings, hasScheduler: false })).toMatchObject({ status: 200, body: { ok: true, job: "switched off" } });
  });

  it("answers 503 when the database is gone, and says nothing about why", async () => {
    const { db, close } = connect("postgres://nobody:secret-word@127.0.0.1:1/nowhere", 1);
    const { status, body } = await ask(db);
    await close();
    expect({ status, body }).toEqual({ status: 503, body: { ok: false, database: "unreachable" } });
  });
});
