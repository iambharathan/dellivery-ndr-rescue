import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { changeAsDesk, takeOver } from "@/chat/desk";
import { aiCalls, conversations, ndrEvents, tenants, tmsWrites } from "@/db/schema";
import { costOf, costPerRescue } from "@/ops/cost";
import { countNumbers, percent } from "@/ops/numbers";
import { createChatWorld, type TestChat } from "../support/chat";

const parcel = (brand: string, preferred_language: string, reason_code = "CUSTOMER_NOT_REACHABLE") => ({
  brand,
  reason_code,
  customer: { name: "Priya", phone: `9${Math.random().toString().slice(2, 11)}`, preferred_language },
});

async function createNumbers() {
  const world = await createChatWorld();
  const { db } = world;
  return {
    ...world,
    /** Moves everything about this chat into the past: the failed attempt, our first message and the result. */
    async took(
      chat: TestChat,
      { connected = 10_000, attempt, contact, settled }: { connected?: number; attempt: number; contact: number; settled?: number },
    ) {
      const ago = (minutes: number) => sql`now() - ${minutes} * interval '1 minute'`;
      const { ndrEventId, shipmentId } = await chat.row();
      await db.update(tenants).set({ createdAt: ago(connected) });
      await db.update(ndrEvents).set({ attemptedAt: ago(attempt) }).where(eq(ndrEvents.id, ndrEventId));
      await db.update(conversations).set({ createdAt: ago(contact) }).where(eq(conversations.id, chat.conversationId));
      if (settled !== undefined) {
        await db.update(tmsWrites).set({ createdAt: ago(settled), settledAt: ago(settled) }).where(eq(tmsWrites.shipmentId, shipmentId));
      }
    },
  };
}

describe("the numbers for the head of operations", () => {
  it("are zero, not wrong, before anything has happened", async () => {
    const { db } = await createNumbers();
    const { total, by } = await countNumbers(db);
    expect(total).toMatchObject({ contacted: 0, resolved: 0, rescued: 0, to_resolve: null, to_contact: null });
    expect(by).toEqual({ reason: [], language: [], brand: [] });
    expect(percent(0, 0)).toBe("–");
    expect(percent(1, 3)).toBe("33%");
  });

  it("count what the TMS has confirmed, by reason, language and brand", async () => {
    const { db, start } = await createNumbers();
    await (await start(parcel("boAt", "en"), "web")).say("yes");
    const returned = await start(parcel("boAt", "ta", "CUSTOMER_REFUSED"), "web");
    await returned.say("வேண்டாம், திருப்பி அனுப்புங்கள்");
    await returned.say("ஆமா");
    await (await start(parcel("Wakefit", "en"), "web")).say("STOP");
    await start(parcel("Wakefit", "en"), "web");

    const { total, by } = await countNumbers(db);
    expect(total).toMatchObject({ contacted: 4, replied: 3, resolved: 2, rescued: 1, by_agent: 2 });
    expect(by.brand).toMatchObject([
      { name: "Wakefit", contacted: 2, resolved: 0 },
      { name: "boAt", contacted: 2, resolved: 2, rescued: 1 },
    ]);
    expect(by.reason).toMatchObject([
      { name: "CUSTOMER_NOT_REACHABLE", contacted: 3, rescued: 1 },
      { name: "CUSTOMER_REFUSED", contacted: 1, resolved: 1, rescued: 0 },
    ]);
    expect(by.language.map(({ name, contacted }) => [name, contacted])).toEqual([["en", 3], ["ta", 1]]);
  });

  it("do not count a booking that the TMS has not confirmed", async () => {
    const { db, start, tms } = await createNumbers();
    const chat = await start(parcel("boAt", "en"), "web");
    tms.faults.next("POST", /reattempt/, "hang_before", 99);
    await chat.say("yes", { withinMs: 300 });
    expect((await countNumbers(db)).total).toMatchObject({ contacted: 1, resolved: 0, rescued: 0 });
  });

  it("take the customer's last word: booked first, then sent back, is not rescued", async () => {
    const { db, start } = await createNumbers();
    const chat = await start(parcel("boAt", "en"), "web");
    await chat.say("yes");
    await chat.say("I don't want it any more, send it back");
    await chat.say("yes");
    expect((await countNumbers(db)).total).toMatchObject({ contacted: 1, resolved: 1, rescued: 0 });
  });

  it("measure from the failed attempt, and from our first message in a test run", async () => {
    const { db, start, took } = await createNumbers();
    const [quick, slow, late, test] = [
      await start(parcel("boAt", "en"), "web"),
      await start(parcel("boAt", "en"), "web"),
      await start(parcel("boAt", "en"), "web"),
      await start(parcel("boAt", "en"), "eval"),
    ];
    for (const chat of [quick, slow, test]) await chat.say("yes");
    await took(quick, { attempt: 60, contact: 50, settled: 40 });
    await took(slow, { attempt: 300, contact: 280, settled: 60 });
    await took(late, { attempt: 200, contact: 100 });
    // A tester took a parcel that had failed four days ago.
    await took(test, { attempt: 4 * 24 * 60, contact: 10, settled: 5 });

    const web = (await countNumbers(db, { channel: "web" })).total;
    expect(web.to_resolve! / 60).toBeCloseTo((20 + 240) / 2, 0);
    expect(web.to_contact! / 60).toBeCloseTo(20, 0);
    expect([web.in_time, web.timed]).toEqual([2, 3]);
    const tests = (await countNumbers(db, { channel: "eval" })).total;
    expect(tests.to_resolve! / 60).toBeCloseTo(5, 0);
    expect(tests).toMatchObject({ to_contact: null, timed: 0 });
  });

  it("do not call us late for a failure from before we were connected", async () => {
    const { db, start, took } = await createNumbers();
    const chat = await start(parcel("boAt", "en"), "web");
    await chat.say("yes");
    await took(chat, { attempt: 150, connected: 45, contact: 40, settled: 35 });
    const { total } = await countNumbers(db);
    expect([total.to_contact! / 60, total.to_resolve! / 60].map(Math.round)).toEqual([5, 10]);
    expect(total).toMatchObject({ in_time: 1, timed: 1 });
  });

  it("count a failure once, however often its chat was started, and a second failure again", async () => {
    const { db, start, startAgain, tms, apiKey } = await createNumbers();
    const chat = await start(parcel("boAt", "en"));
    await chat.say("yes");
    await startAgain(chat.awb);
    expect((await countNumbers(db)).total).toMatchObject({ contacted: 1, rescued: 1 });
    // The new delivery fails too.
    tms.addNdr(apiKey, { ...parcel("boAt", "en"), awb: chat.awb, attempt_no: 2 });
    const { conversationId } = await startAgain(chat.awb);
    // The TMS lists the first failure of a parcel first, so point the new chat at the second one.
    const events = await db.select().from(ndrEvents).where(eq(ndrEvents.shipmentId, (await chat.parcel()).id));
    expect(events).toHaveLength(2);
    const second = events.find((event) => event.attemptNo === 2)!;
    await db.update(conversations).set({ ndrEventId: second.id }).where(eq(conversations.id, conversationId));
    expect((await countNumbers(db)).total).toMatchObject({ contacted: 2, rescued: 1 });
  });

  it("say how much the agent did alone", async () => {
    const { db, start, person, chatDeps } = await createNumbers();
    await (await start(parcel("boAt", "en"), "web")).say("yes");
    const helped = await start(parcel("boAt", "en"), "web");
    const meera = await person("meera");
    await takeOver(chatDeps, meera, helped.conversationId);
    await changeAsDesk(chatDeps, meera, helped.conversationId, { action: "reattempt", date: "2026-12-26", slot: "evening" });
    expect((await countNumbers(db)).total).toMatchObject({ resolved: 2, rescued: 2, by_agent: 1 });
  });

  it("say what it cost: every message that we sent and that the AI read, paid for by those who are rescued", async () => {
    const { db, tenant, start, startAgain } = await createNumbers();
    const rescued = await start(parcel("boAt", "en"), "web");
    await rescued.say("yes");
    const { id: messageId } = (await rescued.messages()).find(({ sender }) => sender === "customer")!;
    const call = {
      tenantId: tenant.id,
      conversationId: rescued.conversationId,
      messageId,
      model: "test",
      prompt: "yes",
      outcome: "answered",
      inputTokens: 500,
      cachedTokens: 0,
      outputTokens: 20,
      costUsd: 0.0001,
      latencyMs: 900,
    };
    // The second one never reached the AI, so the AI has read one message.
    await db.insert(aiCalls).values([call, { ...call, outcome: "paused", inputTokens: 0, outputTokens: 0, costUsd: 0, latencyMs: 0 }]);
    // This one never answers, and we have written twice, because the chat was started again.
    const silent = await start(parcel("Wakefit", "en"), "web");
    await startAgain(silent.awb, "web");

    const { total, by } = await countNumbers(db);
    // Two messages for the parcel that is rescued, and two for the other one.
    expect(total).toMatchObject({ contacted: 2, rescued: 1, sent: 4, ai_calls: 1 });
    expect(total.ai_usd).toBeCloseTo(0.0001);
    // ₹0.115 for a message and ₹93 for a dollar, see src/lib/env.ts.
    expect(costOf(total).messages).toBeCloseTo(0.46);
    expect(costPerRescue(total)).toBeCloseTo(0.46 + 0.0093);
    const [boAt, wakefit] = ["boAt", "Wakefit"].map((brand) => by.brand.find(({ name }) => name === brand)!);
    expect(costPerRescue(boAt!)).toBeCloseTo(0.23 + 0.0093);
    expect(costPerRescue(wakefit!)).toBeNull();
  });

  it("can look at the last days only", async () => {
    const { db, start, took } = await createNumbers();
    await start(parcel("boAt", "en"), "web");
    await took(await start(parcel("boAt", "en"), "web"), { attempt: 3 * 24 * 60, contact: 3 * 24 * 60 });
    expect((await countNumbers(db, { days: 1 })).total.contacted).toBe(1);
    expect((await countNumbers(db, { days: 7 })).total.contacted).toBe(2);
  });
});
