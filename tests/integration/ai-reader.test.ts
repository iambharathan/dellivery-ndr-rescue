import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { secondReader } from "@/ai/second-reader";
import type { ChatDeps } from "@/chat/store";
import { aiCalls, messages } from "@/db/schema";
import { ensureTenant } from "@/tms/tenants";
import { createChatWorld } from "../support/chat";
import { fakeOpenAi } from "../support/fake-openai";

type Behave = Parameters<typeof fakeOpenAi>[0];

/** A chat whose hard messages go to a fake OpenAI. */
async function chatWithAi(behave: Behave, ndr = {}, dailyLimit = 100) {
  const world = await createChatWorld();
  const openAi = await fakeOpenAi(behave);
  const using: ChatDeps = { ...world.chatDeps, secondReader: secondReader({ db: world.db, ask: openAi.ask, dailyLimit }) };
  const chat = await world.start(ndr);
  return {
    ...chat,
    requests: openAi.requests,
    say: (text: string) => chat.say(text, { using }),
    calls: () => world.db.select().from(aiCalls).where(eq(aiCalls.conversationId, chat.conversationId)),
  };
}

/** Rules alone cannot read this: it takes "station" and the rest for unknown words. */
const HARD = "Main toh abhi train mein hoon, kal savere pahunch jaunga, tab le aana";

describe("the AI reads what the rules cannot", () => {
  it("still asks before it books, and books only after a yes", async () => {
    const chat = await chatWithAi(() => ({ language: "hinglish", says: ["deliver"], day: "tomorrow", slot: "morning" }));
    const answer = await chat.say(HARD);
    expect(answer).toContain("Sat 26 Dec");
    expect(chat.bookings()).toBe(0);
    await chat.say("haan");
    expect(chat.bookings()).toBe(1);
    expect(chat.truth()).toMatchObject({ next_attempt: { date: "2026-12-26", slot: "morning" } });
  });

  it("is not asked when the rules understand everything, and never about STOP", async () => {
    const chat = await chatWithAi(() => ({ says: ["yes"] }));
    await chat.say("kal subah bhej do");
    await chat.say("haan");
    await chat.say("STOP sending me this rubbish, xyzzy");
    expect(chat.requests).toEqual([]);
    expect((await chat.row()).status).toBe("opted_out");
    expect(chat.truth()).toMatchObject({ opted_out: true });
  });

  it("writes down what it saw, what it answered and what it cost", async () => {
    const chat = await chatWithAi(() => ({ language: "hinglish", says: ["deliver"], day: "tomorrow", slot: "morning" }));
    await chat.say(HARD);
    const [call] = await chat.calls();
    expect(call).toMatchObject({ outcome: "answered", inputTokens: 1_800, cachedTokens: 1_700, outputTokens: 45 });
    // 100 new tokens, 1,700 from the cache and 45 written: 0.00001 + 0.000017 + 0.0000225 dollars.
    expect(call!.costUsd).toBeCloseTo(0.0000495, 9);
    const [, question] = await chat.messages();
    expect(question!.trace).toMatchObject({ readBy: "ai", rule: "customer wants something" });
  });
});

describe("nothing private leaves our server", () => {
  it("sends no name, phone number or address, not even inside a hard message", async () => {
    const chat = await chatWithAi(
      () => ({
        says: [],
        address: { line1: "Flat [N1], [W6] Residency", area: "[W7]", landmark: "[W8] [W9]", city: null, pincode: "[N2]" },
      }),
      {
        reason_code: "ADDRESS_ISSUE",
        courier_remark: "Address incomplete",
        customer: { name: "Kavya Iyer", phone: "9840012345", preferred_language: "en" },
        address: { line1: "108, Civil Lines", landmark: null, city: "Chennai", pincode: "600013" },
      },
    );
    const answer = await chat.say(
      "Kavya Iyer here, we moved out of Civil Lines. Flat 9C, Marigold Residency, Adyar, behind Lotus Bakery 600020, ring 9840012345",
    );
    // The customer sees the real words again, although the model never did.
    expect(answer).toContain("Flat 9C, Marigold Residency, Adyar");
    expect(answer).toContain("Lotus Bakery");
    expect(answer).toContain("600020");
    expect(chat.requests).toHaveLength(1);
    expect(chat.requests[0]).toContain("Residency");
    for (const secret of ["Kavya", "Iyer", "9C", "Marigold", "Adyar", "Lotus", "Bakery", "600020", "9840012345", "Civil", "108", chat.awb]) {
      expect(chat.requests[0]).not.toContain(secret);
    }
  });

  it("does not believe an address that the customer has not written", async () => {
    const chat = await chatWithAi(() => ({
      says: [],
      address: { line1: "221B Baker Street", area: null, landmark: "[W99]", city: null, pincode: "110001" },
    }));
    const answer = await chat.say("Shifted to a new house last week, near the big water tank");
    expect(answer).not.toMatch(/Baker|110001|W99/);
  });
});

describe("a return cannot be undone", () => {
  it("needs a yes that the rules can read too", async () => {
    const chat = await chatWithAi((prompt) => (prompt.includes("send the parcel back") ? { says: ["yes"] } : { says: ["return"] }));
    await chat.say("Changed my mind about this purchase, take it off my hands");
    // The AI takes this for a yes. The rules hear none, so we ask once more instead.
    await chat.say("do whatever you like with it");
    expect(chat.requests).toHaveLength(2);
    expect(chat.truth()).toMatchObject({ status: "NDR" });
    await chat.say("yes");
    expect(chat.truth()).toMatchObject({ status: "RTO_CONFIRMED" });
  });
});

describe("when the AI does not help", () => {
  it.each<[string, ReturnType<Behave>]>([
    ["is not sure", { says: ["return"], understood: false }],
    ["refuses", "refuse"],
    ["is cut off", "cut off"],
    ["answers with nonsense", "nonsense"],
    ["does not answer in time", "hang"],
    ["is down", { status: 500, code: "server_error" }],
    ["does not accept our key", { status: 401, code: "invalid_api_key" }],
    ["has no credit left", { status: 429, code: "credit_balance_exhausted" }],
  ])("%s: the rules go on alone, and the customer gets an answer", async (_, behaviour) => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const chat = await chatWithAi(() => behaviour);
    // The rules find the day, and that is enough to go on.
    expect(await chat.say(HARD)).toContain("Sat 26 Dec");
    await chat.say("haan");
    expect(chat.bookings()).toBe(1);
    // The reason is logged, but never the text: OpenAI's error messages can repeat it.
    expect(spy.mock.calls.join()).not.toContain("Something about the text");
    spy.mockRestore();
  });

  it("leaves a model that is down alone for a while", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const chat = await chatWithAi(() => ({ status: 401, code: "invalid_api_key" }));
    await chat.say(HARD);
    await chat.say(HARD);
    expect(chat.requests).toHaveLength(1);
    expect((await chat.calls()).map((call) => call.outcome)).toEqual(["401 invalid_api_key", "paused"]);
  });

  it("stops asking when the daily limit is used up", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    // One account may use half of the limit.
    const chat = await chatWithAi(() => ({ says: ["deliver"], day: "tomorrow" }), {}, 4);
    for (let i = 0; i < 4; i++) expect(await chat.say(HARD)).toContain("Sat 26 Dec");
    expect(chat.requests).toHaveLength(2);
  });

  it("keeps help for the others when one account has used up its half", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { db, start, tenant } = await createChatWorld();
    const { ask, requests } = await fakeOpenAi(() => ({ says: ["deliver"] }));
    const read = secondReader({ db, ask, dailyLimit: 4 });
    const other = await ensureTenant(db, { apiKey: "another-account", kind: "eval", name: "other" });
    const { conversationId } = await start();
    const [message] = await db.select().from(messages);
    const askFor = (tenantId: string) => read({ id: message!.id, text: HARD, tenantId, conversationId, question: null, parcel: [] });
    for (let i = 0; i < 3; i++) await askFor(tenant.id);
    expect(requests).toHaveLength(2);
    for (let i = 0; i < 3; i++) await askFor(other.id);
    expect(requests).toHaveLength(4);
  });
});
