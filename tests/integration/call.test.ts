import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { endOldCalls, startCall } from "@/chat/call";
import { callMe, loadCustomerChat, onThePhone, sayAsCustomer } from "@/chat/customer";
import { takeOver } from "@/chat/desk";
import type { ChatDeps } from "@/chat/store";
import { noteTestRun } from "@/chat/test-runs";
import { conversations, type Conversation } from "@/db/schema";
import type { FakeNdr } from "../../fake-tms/server";
import { createChatWorld } from "../support/chat";
import { FRIDAY } from "../support/pure-chat";

/** The agent calls customers who do not answer. It is Friday, 15:00, and the clock moves only when a test says so. */
async function openPage(ndr: Partial<FakeNdr> = {}, channel: Conversation["channel"] = "web") {
  const world = await createChatWorld();
  const chat = await world.start(ndr, channel);
  const { id } = await chat.parcel();
  let clock = FRIDAY;
  const deps: ChatDeps = { ...world.chatDeps, now: () => clock };
  const deadline = () => ({ deadline: Date.now() + 10_000 });
  const page = async () => (await loadCustomerChat(world.db, id, clock))!;
  return {
    ...world,
    deps,
    chat,
    page,
    call: () => startCall(deps, "meera", chat.conversationId),
    callMe: () => callMe(deps, id),
    phone: (news: Parameters<typeof onThePhone>[2]) => onThePhone(deps, id, news, deadline()),
    say: (text: string) => sayAsCustomer(deps, id, { text, clientId: randomUUID() }, deadline()),
    /** The customer presses keys: "21" is first 2, then 1. */
    async press(keys: string) {
      let menu = (await page()).call!.menu;
      for (const pressed of keys) {
        const key = menu!.keys.find(({ key }) => key === pressed)!;
        if (key.says) await sayAsCustomer(deps, id, { text: key.says, clientId: randomUUID() }, deadline());
        menu = key.then ?? null;
      }
    },
    later(seconds: number) {
      clock = new Date(clock.getTime() + seconds * 1000);
    },
    /** What happened on the phone. */
    calls: async () => (await chat.timeline()).filter((kind) => kind.startsWith("phone.")),
  };
}

const RINGS = { ok: true };

describe("a call to a customer who does not answer", () => {
  it("rings, says who it is, and books with one key, exactly once", async () => {
    const { call, page, phone, press, chat, calls } = await openPage();
    expect(await call()).toEqual(RINGS);
    expect((await page()).call).toEqual({ isRinging: true, speaks: "en", said: null, menu: null });

    await phone("answered");
    const onThePhone = (await page()).call!;
    expect(onThePhone.said!.text).toMatch(/^Hello \w+, this is an automatic call from Dellivery.* Shall we deliver it tomorrow, Saturday 26 December, in the evening\?$/);
    expect(onThePhone.menu!.keys.map(({ key, label }) => `${key} ${label}`)).toEqual(["1 Yes", "2 Another time", "9 Talk to a person", "7 No more messages"]);

    await press("1");
    expect(chat.bookings()).toBe(1);
    expect(chat.truth()).toMatchObject({ status: "REATTEMPT_SCHEDULED", next_attempt: { date: "2026-12-26", slot: "evening" } });
    const { call: goodbye, lines } = await page();
    expect(goodbye).toMatchObject({ isRinging: false, menu: null, said: { text: expect.stringMatching(/^Done! .* Thank you, and goodbye\.$/) } });
    // Everything that was said also stands in the chat, the way we write it.
    expect(lines.map(({ from }) => from)).toEqual(["agent", "agent", "customer", "agent"]);
    expect(lines[1]!.text).toContain("Shall we deliver it tomorrow (Sat 26 Dec) in the evening?");

    await phone("ended");
    expect((await page()).call).toBeNull();
    expect(await calls()).toEqual(["phone.ringing", "phone.answered", "phone.ended"]);
    expect((await chat.row()).status).toBe("resolved");
  });

  it("agrees on another time, step by step", async () => {
    const { call, phone, press, page, chat } = await openPage();
    await call();
    await phone("answered");
    await press("2");
    expect((await page()).call!.said!.text).toBe("Which day and time suit you?");
    await press("23"); // Monday, in the evening.
    expect(chat.bookings()).toBe(0);
    await press("1");
    expect(chat.truth()).toMatchObject({ next_attempt: { date: "2026-12-28", slot: "evening" } });
    expect(chat.bookings()).toBe(1);
  });

  it("reads Hinglish from the Hindi text, and asks for an address in the chat", async () => {
    const { call, phone, page } = await openPage({ customer: { name: "Nisha Arora", phone: "9000000000", preferred_language: "hinglish" }, reason_code: "ADDRESS_ISSUE", courier_remark: "Address incomplete" });
    await call();
    await phone("answered");
    const { speaks, said, menu } = (await page()).call!;
    expect(speaks).toBe("hi");
    expect(said!.text).toContain("Kripya iska jawab hamari chat mein likh dijiye. Dhanyavaad, namaste.");
    expect(said!.voice).toContain("कृपया इसका जवाब हमारी चैट में लिख दीजिए। धन्यवाद, नमस्ते।");
    expect(menu).toBeNull();
  });

  it("goes to one of two open pages only", async () => {
    const { call, phone, chat, calls } = await openPage();
    await call();
    await Promise.all([phone("answered"), phone("answered")]);
    expect(await calls()).toEqual(["phone.ringing", "phone.answered"]);
    expect(await chat.messages()).toHaveLength(2);
  });

  it("offers a new slot when the old one is over, and a yes means the new one", async () => {
    const { callMe, phone, press, page, chat, later } = await openPage({}, "demo");
    later(30 * 3600 + 5 * 60); // Saturday, 21:05. The offer was Saturday evening.
    await callMe();
    await phone("answered");
    const { call, lines } = await page();
    expect(call!.said!.text).toContain("Shall we deliver it on Monday 28 December in the evening?");
    expect(lines.at(-1)!.text).toContain("on Mon 28 Dec in the evening");
    await press("1");
    expect(chat.truth()).toMatchObject({ next_attempt: { date: "2026-12-28", slot: "evening" } });
  });
});

describe("a call that comes to nothing", () => {
  it.each(["declined", "missed"] as const)("is %s once, and the chat still waits for a person", async (how) => {
    const { call, phone, page, chat, calls, db } = await openPage();
    await db.update(conversations).set({ status: "needs_human" }).where(eq(conversations.id, chat.conversationId));
    await call();
    await phone(how);
    await phone(how);
    await phone("answered");
    expect((await page()).call).toBeNull();
    expect(await calls()).toEqual(["phone.ringing", `phone.${how}`]);
    expect((await chat.row()).status).toBe("needs_human");
    expect(await chat.messages()).toHaveLength(1);
    // The question is still open, and a late answer counts.
    expect(await chat.say("yes")).toContain("Done!");
    expect(chat.bookings()).toBe(1);
  });

  it("stops ringing after 45 seconds, also when nobody has the page open", async () => {
    const { call, page, later, deps, calls, phone } = await openPage();
    await call();
    later(44);
    expect((await page()).call).toMatchObject({ isRinging: true });
    expect(await endOldCalls(deps)).toBe(0);
    later(2);
    expect((await page()).call).toBeNull();
    await phone("answered"); // Too late.
    expect(await endOldCalls(deps)).toBe(1);
    expect(await endOldCalls(deps)).toBe(0);
    expect(await calls()).toEqual(["phone.ringing", "phone.missed"]);
  });

  it("ends by itself when somebody closes the page in the middle", async () => {
    const { call, phone, later, deps, calls } = await openPage();
    await call();
    await phone("answered");
    later(9 * 60);
    expect(await endOldCalls(deps)).toBe(0);
    later(2 * 60);
    expect(await endOldCalls(deps)).toBe(1);
    expect(await calls()).toEqual(["phone.ringing", "phone.answered", "phone.ended"]);
  });

  it("finishes what they agreed to when they hang up right after the key", async () => {
    const { call, phone, press, page, chat, tms } = await openPage();
    await call();
    await phone("answered");
    tms.faults.next("POST", /reattempt/, "error_after", 1);
    const answer = press("1");
    await new Promise((done) => setTimeout(done, 50));
    await phone("ended");
    expect((await page()).call).toBeNull();
    await answer;
    expect(chat.bookings()).toBe(1);
    const { call: over, lines } = await page();
    expect(over).toBeNull();
    expect(lines.at(-1)!.text).toMatch(/^Done!/);
  });
});

describe("when the agent may not call", () => {
  it("does not call twice, at night, or somebody who has just written", async () => {
    const twice = await openPage();
    await twice.call();
    expect(await twice.call()).toMatchObject({ ok: false, problem: expect.stringContaining("It rings on the customer's page.") });
    await twice.phone("answered");
    expect(await twice.call()).toMatchObject({ ok: false, problem: "The agent is on the phone with this customer." });
    await twice.phone("ended");
    expect(await twice.call()).toMatchObject({ ok: false, problem: expect.stringContaining("called once") });

    const night = await openPage();
    night.later(6 * 3600); // 21:00
    expect(await night.call()).toMatchObject({ ok: false, problem: expect.stringContaining("between 9 and 21") });
    expect(await night.calls()).toEqual([]);
  });

  it("does not call when nothing is open: solved, stopped, or with a person", async () => {
    const solved = await openPage();
    await solved.say("yes");
    expect(await solved.call()).toMatchObject({ ok: false, problem: expect.stringContaining("nothing to ask") });

    const stopped = await openPage();
    await stopped.say("STOP");
    expect(await stopped.call()).toMatchObject({ ok: false, problem: expect.stringContaining("STOP") });

    const taken = await openPage();
    await takeOver(taken.deps, await taken.person("meera"), taken.chat.conversationId);
    expect(await taken.call()).toMatchObject({ ok: false, problem: expect.stringContaining("nothing to ask") });
  });

  it("looks into the TMS first: what is settled there needs no call", async () => {
    const { call, chat, calls } = await openPage();
    Object.assign(chat.truth(), { status: "REATTEMPT_SCHEDULED", next_attempt: { date: "2026-12-28", slot: "morning" } });
    expect(await call()).toEqual({ ok: false, problem: "No call needed: Somebody has already settled it in the TMS." });
    expect((await chat.row()).status).toBe("resolved");
    expect(await calls()).toEqual([]);
  });

  it("does not call when the TMS does not answer", async () => {
    const { deps, chat, tms, calls } = await openPage();
    tms.faults.next("GET", /shipments/, "error_before", 1000);
    expect(await startCall({ ...deps, patienceMs: 300 }, "meera", chat.conversationId)).toMatchObject({ ok: false, problem: expect.stringContaining("The TMS does not answer") });
    expect(await calls()).toEqual([]);
  });

  it("does not disturb a test run, and has no public button for real customers", async () => {
    const run = await openPage({}, "eval");
    await noteTestRun(run.db, run.tenant.id);
    expect(await run.call()).toMatchObject({ ok: false, problem: expect.stringContaining("automatic test") });
    const real = await openPage();
    expect(await real.callMe()).toMatchObject({ ok: false });
    expect(await real.calls()).toEqual([]);
  });

  it("calls a test delivery again, at any time, but not without end", async () => {
    const { callMe, phone, later, calls } = await openPage({}, "demo");
    later(9 * 3600); // Midnight.
    for (let i = 0; i < 5; i += 1) {
      expect(await callMe()).toEqual(RINGS);
      await phone("declined");
    }
    expect(await callMe()).toMatchObject({ ok: false, problem: expect.stringContaining("a lot of calls") });
    expect((await calls()).filter((kind) => kind === "phone.ringing")).toHaveLength(5);
  });
});

describe("a call and the people around it", () => {
  it("ends when somebody of the team takes the chat over", async () => {
    const { call, phone, page, person, deps, chat } = await openPage();
    await call();
    await phone("answered");
    await takeOver(deps, await person("meera"), chat.conversationId);
    expect((await page()).call).toBeNull();
    expect((await chat.row()).callState).toBe("ended");
  });

  it("ends when they write while it rings, and that settles it", async () => {
    const { call, phone, say, page, chat, calls } = await openPage();
    await call();
    await say("yes");
    await phone("answered");
    expect((await page()).call).toBeNull();
    expect(chat.bookings()).toBe(1);
    expect(await calls()).toEqual(["phone.ringing", "phone.ended"]);
  });

  it("confirms a STOP, says goodbye, and never comes back", async () => {
    const { call, phone, press, page, chat } = await openPage();
    await call();
    await phone("answered");
    await press("7");
    expect(await page()).toMatchObject({
      hasStopped: true,
      answers: [],
      call: { menu: null, said: { text: "Okay. We will not send you any more messages. Thank you, and goodbye." } },
    });
    expect(chat.truth()).toMatchObject({ opted_out: true });
    await phone("ended");
    expect((await page()).call).toBeNull();
    expect(await call()).toMatchObject({ ok: false, problem: expect.stringContaining("STOP") });
  });

  it("falls silent when they say STOP in the chat about another parcel", async () => {
    const priya = { customer: { name: "Priya", phone: "9840012345", preferred_language: "en" } };
    for (const isAnswered of [false, true]) {
      const { call, phone, page, start } = await openPage(priya);
      const other = await start(priya, "web");
      await call();
      if (isAnswered) await phone("answered");
      expect((await page()).call).not.toBeNull();
      await other.say("STOP");
      expect(await page()).toMatchObject({ hasStopped: true, call: null });
    }
  });
});
