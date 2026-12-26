import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { addressSoFar } from "@/agent/decide";
import { changeAsDesk, closeChat, giveUpStuck, handBack, releaseLeftChats, retryStuck, takeOver, writeAsDesk } from "@/chat/desk";
import { QUICK_REPLIES } from "@/chat/quick-replies";
import { factsOf } from "@/chat/facts";
import { followUp } from "@/chat/follow-up";
import { loadParcel } from "@/chat/store";
import { noteTestRun, testRunSecondsLeft } from "@/chat/test-runs";
import { tenants, tmsWrites, timelineEvents } from "@/db/schema";
import { addDays, istDate } from "@/lib/ist";
import type { WriteIntent } from "@/tms/types";
import { createChatWorld } from "../support/chat";
import { FRIDAY } from "../support/pure-chat";

const MONDAY = addDays(istDate(FRIDAY), 3);
const MONDAY_EVENING: WriteIntent = { action: "reattempt", date: MONDAY, slot: "evening" };
const OK = { ok: true };
const customer = (preferred_language: string, phone = "9840012345") => ({ customer: { name: "Priya Sharma", phone, preferred_language } });

/** A world with two people at the desk, and a chat that Meera has taken over. */
async function createDesk(ndr: Parameters<Awaited<ReturnType<typeof createChatWorld>>["start"]>[0] = customer("en")) {
  const world = await createChatWorld();
  const [meera, ravi] = [await world.person("meera"), await world.person("ravi")];
  const chat = await world.start(ndr, "web");
  const id = chat.conversationId;
  const deps = world.chatDeps;
  expect(await takeOver(deps, meera, id)).toEqual(OK);
  return {
    ...world,
    meera,
    ravi,
    chat,
    deps,
    id,
    write: (text: string, isSure = false) => writeAsDesk(deps, meera, id, { text, isSure }),
    change: (intent: WriteIntent, using = deps) => changeAsDesk(using, meera, id, intent),
    handBack: () => handBack(deps, meera, id),
    /** The last message, and who wrote it. */
    last: async () => (await chat.messages()).at(-1)!,
    texts: async () => (await chat.messages()).map(({ sender, text }) => `${sender}: ${text}`),
    by: async (kind: string) =>
      (await world.db.select().from(timelineEvents).where(eq(timelineEvents.kind, kind))).map(({ actor, summary }) => `${actor}: ${summary}`),
  };
}

describe("while a person has the chat", () => {
  it("the agent says nothing, but tells the person what the customer wants and what to answer", async () => {
    const { chat, last, by } = await createDesk(customer("hinglish"));
    expect(await chat.say("kal shaam ko bhej do")).toBe("");
    const { sender, trace } = await last();
    expect(sender).toBe("customer");
    expect(trace).toMatchObject({ readBy: "rules", rule: "a person has this chat", reading: { slot: "evening", day: { kind: "in_days", days: 1 } } });
    expect(trace!.suggestion!.text).toMatch(/Ek baar check kar lijiye:\n.*kal \(Sat 26 Dec\) shaam/);
    expect(trace!.suggestion!.english).toMatch(/tomorrow \(Sat 26 Dec\) in the evening/);
    // For the form that the person fills in.
    expect((await chat.row()).state.draft).toEqual({ date: "2026-12-26", slot: "evening" });
    expect(chat.bookings()).toBe(0);
    expect(await by("desk.taken_over")).toEqual(["meera: Took over the chat from the agent"]);
  });

  it('a "yes" does not answer the question that the agent asked before', async () => {
    const { chat } = await createDesk();
    expect(chat.opener[0]).toContain("Shall we deliver it");
    expect(await chat.say("yes")).toBe("");
    expect(chat.bookings()).toBe(0);
  });

  it("STOP works at once, and then nobody can write any more, the person neither", async () => {
    const { chat, write, change, sweep } = await createDesk();
    expect(await chat.say("STOP")).toContain("not send you any more messages");
    expect(await chat.row()).toMatchObject({ status: "opted_out", handledBy: null });
    expect(chat.truth().opted_out).toBe(true);
    const before = await chat.messages();
    expect(await write("Hello?")).toMatchObject({ ok: false, problem: expect.stringContaining("STOP") });
    expect(await change(MONDAY_EVENING)).toMatchObject({ ok: false });
    await sweep();
    expect(await chat.messages()).toHaveLength(before.length);
  });

  it("the customer gets no reminder from the agent", async () => {
    const { chat, deps, silentFor } = await createDesk();
    await silentFor(500, chat);
    expect(await followUp(deps, { waitMinutes: 120, deadline: Date.now() + 5_000 })).toEqual({ reminded: 0, handedOver: 0 });
    expect(await chat.messages()).toHaveLength(1);
  });

  it("only that person can write, until somebody else takes it from them", async () => {
    const { chat, deps, ravi, id, write, by, last } = await createDesk();
    expect(await writeAsDesk(deps, ravi, id, { text: "Hi" })).toEqual({ ok: false, problem: "meera has this chat now." });
    expect(await changeAsDesk(deps, ravi, id, MONDAY_EVENING)).toMatchObject({ ok: false });
    expect(await write("  Hello Priya, this is Meera from Dellivery.  ")).toEqual(OK);
    expect(await last()).toMatchObject({ sender: "ops", text: "Hello Priya, this is Meera from Dellivery.", trace: { by: "meera" } });

    expect(await takeOver(deps, ravi, id)).toEqual(OK);
    expect(await write("Me again")).toEqual({ ok: false, problem: "ravi has this chat now." });
    expect(await by("desk.taken_over")).toEqual(["meera: Took over the chat from the agent", "ravi: Took over the chat from meera"]);
    expect(chat.bookings()).toBe(0);
  });

  it("ready-made texts and the agent's suggestion keep their English version, for the next colleague", async () => {
    const { chat, write, last } = await createDesk(customer("ta"));
    const [introduction] = QUICK_REPLIES;
    await write(introduction!.text.ta);
    expect((await last())!.trace!.english).toBe(introduction!.text.en);
    await chat.say("நாளை மாலை வாங்க");
    const { text, english } = (await last())!.trace!.suggestion!;
    await write(text);
    expect((await last())!.trace).toEqual({ by: "meera", english });
    expect(english).toContain("tomorrow (Sat 26 Dec) in the evening");
    await write("வணக்கம்");
    expect((await last())!.trace).toEqual({ by: "meera" });
  });

  it("asks twice before a person writes about money", async () => {
    const { chat, write } = await createDesk();
    expect(await write("You will get a full refund, I promise")).toMatchObject({
      ok: false,
      problem: expect.stringContaining("Nobody may promise"),
      canInsist: true,
    });
    expect(await write("आपको 20% डिस्काउंट मिलेगा")).toMatchObject({ ok: false });
    expect(await chat.messages()).toHaveLength(1);
    expect(await write("Sorry, we cannot give a refund", true)).toEqual(OK);
    expect(await write(" ")).toMatchObject({ ok: false });
    expect(await write("x".repeat(1_001))).toMatchObject({ ok: false });
    expect(await chat.messages()).toHaveLength(2);
  });
});

describe("a change by a person", () => {
  it("is made once, and the customer hears it in their own language", async () => {
    const { chat, change, last, by } = await createDesk(customer("ta"));
    expect(await change(MONDAY_EVENING)).toMatchObject({ ok: true, note: expect.stringContaining("the customer knows") });
    expect(chat.truth().next_attempt).toEqual({ date: MONDAY, slot: "evening" });
    expect(await last()).toMatchObject({ sender: "agent", text: expect.stringMatching(/முடிந்தது.*திங்கட்கிழமை.*மாலை/) });
    expect((await chat.row()).status).toBe("resolved");
    // The timeline says who it was.
    expect(await by("write.saved")).toEqual(["meera: Re-attempt on Mon 28 Dec, evening: sending to the TMS"]);
  });

  it("is made once when the TMS loses its reply, and after a double click", async () => {
    const { chat, change, tms } = await createDesk();
    tms.faults.next("POST", /reattempt/, "drop_after");
    const clicks = await Promise.all([change(MONDAY_EVENING), change(MONDAY_EVENING)]);
    expect(clicks).toContainEqual(expect.objectContaining({ ok: true }));
    expect(clicks).toContainEqual({ ok: false, problem: "The TMS already has it like this." });
    expect(chat.bookings()).toBe(1);
    expect(await chat.messages()).toHaveLength(2);
  });

  it("goes on in the background when the TMS is slow. The customer hears only the end of it", async () => {
    const { chat, change, tms, deps, sweep, write } = await createDesk();
    tms.faults.next("POST", /reattempt/, "hang_before", 99);
    const inAHurry = { ...deps, patienceMs: 700 };
    expect(await change(MONDAY_EVENING, inAHurry)).toMatchObject({ ok: true, note: expect.stringContaining("not confirmed it yet") });
    expect(await chat.messages()).toHaveLength(1);
    // Meera can go on talking, but not change something else before this one is clear.
    expect(await write("One moment please")).toEqual(OK);
    expect(await change({ action: "prepaid" }, inAHurry)).toMatchObject({ ok: false, problem: expect.stringContaining("last change") });

    tms.faults.clear();
    await sweep();
    await sweep();
    expect(chat.bookings()).toBe(1);
    const texts = (await chat.messages()).map((message) => message.text);
    expect(texts).toHaveLength(3);
    expect(texts[2]).toContain("Done! Your Kurta will come on Mon 28 Dec in the evening.");
  });

  it("tells the person why it was refused, and the customer nothing", async () => {
    const { chat, change } = await createDesk();
    expect(await change({ action: "reattempt", date: "2026-12-27", slot: "morning" })).toEqual({ ok: false, problem: "There are no deliveries on Sundays." });
    expect(await change({ action: "reattempt", date: "2026-12-25", slot: "morning" })).toMatchObject({ ok: false, problem: "That time is already over." });
    const address = { action: "address", line1: "12, MG Road", landmark: null, city: "Bengaluru" } as const;
    expect(await change({ ...address, pincode: "560001" })).toMatchObject({ ok: false, problem: expect.stringContaining("no delivery to pincode 560001") });
    // Corrected the pincode and forgot the city. The TMS itself would take it.
    expect(await change({ ...address, pincode: "411021" })).toEqual({
      ok: false,
      problem: "Pincode 411021 is in Pune, not in Bengaluru. Please correct one of them.",
    });
    // Somebody has opted the parcel out in the TMS itself. We only learn it now.
    chat.truth().opted_out = true;
    expect(await change(MONDAY_EVENING)).toMatchObject({ ok: false, problem: expect.stringContaining("opted out") });
    expect(await chat.messages()).toHaveLength(1);
    expect(chat.bookings()).toBe(0);
  });

  it("asks the customer nothing: the next question is the person's", async () => {
    const { chat, change, last } = await createDesk();
    await change({ action: "address", line1: "12, MG Road", landmark: "City Mall", city: "Mumbai", pincode: "400013" });
    expect((await last()).text).toBe("Thank you, your address is saved.");
    expect(await chat.row()).toMatchObject({ status: "open", state: { question: null } });
    await change({ action: "prepaid" });
    expect((await last()).text).toMatch(/^You can pay ₹399 online here: https:\/\/pay\.\S+$/);
    expect(await change({ action: "prepaid" })).toMatchObject({ ok: false });
  });

  it("sends the parcel back when the customer insists", async () => {
    const { chat, change, last } = await createDesk();
    expect(await change({ action: "rto", reason: "Customer insists on the phone" })).toMatchObject({ ok: true });
    expect(chat.truth().status).toBe("RTO_CONFIRMED");
    expect((await last()).text).toContain("the parcel goes back to");
    expect(await change(MONDAY_EVENING)).toMatchObject({ ok: false, problem: expect.stringContaining("on its way back") });
  });

  it("is not told to somebody else who has this phone", async () => {
    const { chat, change } = await createDesk();
    await chat.say("wrong number");
    const before = await chat.messages();
    expect(await change(MONDAY_EVENING)).toEqual({ ok: true, note: "Done. The TMS has confirmed it." });
    expect(chat.bookings()).toBe(1);
    expect(await chat.messages()).toHaveLength(before.length);
  });

  it("opts the customer out without one more message, in all their chats", async () => {
    const { chat, change, start } = await createDesk();
    const other = await start(customer("en", "+91 98400-12345"), "web");
    expect(await change({ action: "opt_out" })).toMatchObject({ ok: true, note: expect.stringContaining("Nobody will write") });
    expect(chat.truth().opted_out).toBe(true);
    expect(await chat.messages()).toHaveLength(1);
    expect((await other.row()).status).toBe("opted_out");
  });
});

describe("a change that the customer had agreed to before", () => {
  it("still ends in one booking and one message, without a new question", async () => {
    const world = await createChatWorld();
    const meera = await world.person("meera");
    const chat = await world.start({ ...customer("en"), reason_code: "ADDRESS_ISSUE", courier_remark: "House number missing" }, "web");
    await chat.say("House 12, MG Road");
    await chat.say("near City Mall");
    world.tms.faults.next("POST", /address/, "hang_before", 99);
    expect(await chat.say("yes", { withinMs: 700 })).toContain("not confirmed it yet");

    expect(await takeOver(world.chatDeps, meera, chat.conversationId)).toEqual(OK);
    world.tms.faults.clear();
    await world.sweep();
    const last = (await chat.messages()).at(-1)!;
    expect(last.text).toBe("Thank you, your address is saved.");
    expect((await chat.row()).state.question).toBeNull();
    expect(chat.truth().timeline.filter((entry) => entry.event === "ADDRESS_UPDATED")).toHaveLength(1);
  });

  it("is reported without a word about the rest. That stays in the forms", async () => {
    const world = await createChatWorld();
    const meera = await world.person("meera");
    const chat = await world.start(customer("en"), "web");
    await chat.say("I have moved. Flat 5, MG Road, Bengaluru");
    await chat.say("I have no cash");
    world.tms.faults.next("POST", /payment-mode/, "hang_before", 99);
    expect(await chat.say("yes", { withinMs: 700 })).toContain("not confirmed it yet");

    expect(await takeOver(world.chatDeps, meera, chat.conversationId)).toEqual(OK);
    world.tms.faults.clear();
    await world.sweep();
    expect((await chat.messages()).at(-1)!.text).toMatch(/^You can pay ₹399 online here: \S+$/);
    expect(await chat.row()).toMatchObject({ handledBy: meera.id, state: { question: null, draft: { address: { line1: "Flat 5, MG Road" } } } });

    expect(await handBack(world.chatDeps, meera, chat.conversationId)).toEqual(OK);
    expect((await chat.messages()).at(-1)!.text).toContain("6-digit pincode");
  });
});

describe("a customer who has moved to a place without deliveries", () => {
  it("the person finds the new address in the form, without a pincode, and the agent goes on with the rest", async () => {
    const world = await createChatWorld();
    const meera = await world.person("meera");
    const chat = await world.start(customer("en"), "web");
    const { chatDeps: deps } = world;
    const form = async () => {
      const row = await chat.row();
      const { shipment, event } = await loadParcel(world.db, row);
      return addressSoFar(row.state, await factsOf(world.db, row, shipment, event));
    };
    await chat.say("I have moved. Flat 9, Rose Apartments, near the temple, Bengaluru 560001");
    expect(await chat.say("yes, 560001 is right")).toContain("asked a person");
    // The new address is not lost while they wait for the person, and nothing is booked to the old one.
    expect(await chat.say("Monday evening")).toContain("A person from our team will write to you");
    expect(await chat.row()).toMatchObject({ status: "needs_human", state: { draft: { date: MONDAY, slot: "evening" } } });
    expect(await chat.say("yes")).not.toContain("Done!");
    expect(chat.bookings()).toBe(0);

    await takeOver(deps, meera, chat.conversationId);
    const { line1, landmark, city, pincode } = await form();
    expect({ line1, landmark, city, pincode }).toEqual({ line1: "Flat 9, Rose Apartments", landmark: "the temple", city: "Bengaluru", pincode: "" });

    // They find out together that the office is better. After that, the agent still knows about Monday evening.
    expect(await changeAsDesk(deps, meera, chat.conversationId, { action: "address", line1: "12, Church Street", landmark, city, pincode: "560034" })).toMatchObject({ ok: true });
    expect(await form()).toMatchObject({ line1: "12, Church Street", pincode: "560034" });
    expect(await handBack(deps, meera, chat.conversationId)).toEqual(OK);
    expect((await chat.messages()).at(-1)!.text).toContain("Mon 28 Dec in the evening");
    expect(await chat.say("yes")).toContain("Done!");
    expect(chat.truth()).toMatchObject({ next_attempt: { date: MONDAY, slot: "evening" }, address: { line1: "12, Church Street", pincode: "560034" } });
  });
});

describe("giving the chat back", () => {
  it("lets the agent go on with what the customer said in the meantime", async () => {
    const { chat, write, handBack, last, by } = await createDesk();
    await write("How can I help you?");
    await chat.say("Please bring it on Monday evening");
    expect(await handBack()).toEqual(OK);
    expect((await last()).text).toContain("Mon 28 Dec in the evening");
    expect(await by("desk.handed_back")).toEqual(["meera: Gave the chat back to the agent"]);
    expect(await chat.row()).toMatchObject({ status: "open", handledBy: null });
    expect(await chat.say("yes")).toContain("Done!");
    expect(chat.truth().next_attempt).toEqual({ date: MONDAY, slot: "evening" });
  });

  it("asks for the address again when that is still missing", async () => {
    const { chat, handBack, last } = await createDesk({ ...customer("en"), reason_code: "ADDRESS_ISSUE", courier_remark: "Address not found" });
    expect(await handBack()).toEqual(OK);
    expect((await last()).text).toContain("full address");
    expect((await chat.row()).state.question).toEqual({ ask: "address" });
  });

  it("says nothing when everything is settled, and helps again when the customer writes", async () => {
    const { chat, change, handBack } = await createDesk();
    await change(MONDAY_EVENING);
    const before = await chat.messages();
    expect(await handBack()).toEqual(OK);
    expect(await chat.messages()).toHaveLength(before.length);
    expect((await chat.row()).status).toBe("resolved");
    expect(await chat.say("Can you come in the morning instead?")).toContain("Mon 28 Dec in the morning");
  });

  it("is not possible when the phone belongs to somebody else", async () => {
    const { chat, handBack, deps, meera, id } = await createDesk();
    await chat.say("Wrong number, I am not Priya");
    expect(await handBack()).toMatchObject({ ok: false, problem: expect.stringContaining("somebody else") });
    expect(await closeChat(deps, meera, id, "Wrong number. Asked the seller for the right one")).toEqual(OK);
    expect(await chat.row()).toMatchObject({ status: "closed", handledBy: null });
  });

  it("leaves it to the agent to say how the last change ended", async () => {
    const { chat, change, handBack, deps, tms, sweep } = await createDesk();
    tms.faults.next("POST", /reattempt/, "hang_before", 99);
    await change(MONDAY_EVENING, { ...deps, patienceMs: 700 });
    expect(await handBack()).toEqual(OK);
    // No new question while the answer to the last one is on its way.
    expect(await chat.messages()).toHaveLength(1);
    // The TMS refuses it in the end. The person is gone, so the agent has to deal with it.
    tms.faults.clear();
    chat.truth().status = "RTO_CONFIRMED";
    await sweep();
    expect((await chat.row()).accepted).toBeNull();
    expect((await chat.messages()).length).toBeGreaterThan(1);
  });

  it("happens by itself when the person has left", async () => {
    const { chat, deps, leftAloneFor, by, meera, id } = await createDesk();
    await leftAloneFor(59, chat);
    expect(await releaseLeftChats(deps)).toBe(0);
    await leftAloneFor(61, chat);
    expect(await releaseLeftChats(deps)).toBe(1);
    expect(await chat.row()).toMatchObject({ status: "open", handledBy: null });
    expect(await by("desk.left_alone")).toHaveLength(1);
    expect(await chat.messages()).toHaveLength(1);

    // A customer who is waiting goes on the list for the next person. A "thanks" waits for nothing.
    await takeOver(deps, meera, id);
    await chat.say("my neighbour can take it, is that possible?");
    await leftAloneFor(61, chat);
    await releaseLeftChats(deps);
    expect((await chat.row()).status).toBe("needs_human");
  });

  it("happens sooner after the parcel is settled", async () => {
    const { chat, change, deps, leftAloneFor } = await createDesk();
    await change(MONDAY_EVENING);
    await chat.say("ok thank you");
    await leftAloneFor(11, chat);
    expect(await releaseLeftChats(deps)).toBe(1);
    expect(await chat.row()).toMatchObject({ status: "resolved", handledBy: null });
  });
});

describe("closing a chat", () => {
  it("needs a note, and the customer can still come back", async () => {
    const { chat, deps, meera, id, by } = await createDesk();
    expect(await closeChat(deps, meera, id, "  ")).toMatchObject({ ok: false });
    expect(await closeChat(deps, meera, id, "Will pick it up at the hub")).toEqual(OK);
    expect(await by("desk.closed")).toEqual(["meera: Closed the chat: Will pick it up at the hub"]);
    expect(await chat.messages()).toHaveLength(1);
    expect(await chat.say("ok")).toBe("");
    expect(await chat.say("please deliver it on Monday morning")).toContain("Mon 28 Dec in the morning");
  });
});

describe("a change that the TMS never answered clearly", () => {
  /** The customer has agreed to a new address and a day, and the TMS has been silent for more than six hours. */
  async function createStuck() {
    const world = await createChatWorld();
    const { chatDeps: deps, tms, db } = world;
    const meera = await world.person("meera");
    const chat = await world.start({ ...customer("en"), reason_code: "ADDRESS_ISSUE", courier_remark: "House number missing" }, "web");
    await chat.say("House 12, near City Mall. Please come on Monday evening");
    tms.faults.next("POST", /./, "hang_before", 99);
    expect(await chat.say("yes", { withinMs: 700 })).toContain("not confirmed it yet");
    await db.update(tmsWrites).set({ createdAt: sql`now() - interval '7 hours'` });
    await world.sweep({ withinMs: 700 });
    tms.faults.clear();
    const writes = () => db.select().from(tmsWrites).orderBy(tmsWrites.seq);
    expect((await writes()).map(({ action, status }) => [action, status])).toEqual([["address", "needs_human"], ["reattempt", "needs_human"]]);
    expect((await chat.row()).status).toBe("needs_human");
    return { ...world, deps, meera, chat, id: chat.conversationId, writes, last: async () => (await chat.messages()).at(-1)!.text };
  }

  it("blocks the parcel until a person tries it again. Then all of it is done, and the customer knows", async () => {
    const { chat, deps, meera, id, last } = await createStuck();
    await takeOver(deps, meera, id);
    expect(await changeAsDesk(deps, meera, id, { action: "prepaid" })).toMatchObject({ ok: false, problem: expect.stringContaining("deal with that one first") });
    expect(await retryStuck(deps, meera, id)).toMatchObject({ ok: true, note: expect.stringContaining("the customer knows") });
    expect(chat.truth()).toMatchObject({ status: "REATTEMPT_SCHEDULED", next_attempt: { date: MONDAY, slot: "evening" } });
    expect(chat.truth().address.line1).toContain("House 12");
    expect(chat.bookings()).toBe(1);
    expect(await last()).toMatch(/address is saved.*Mon 28 Dec in the evening/s);
    expect((await chat.row()).status).toBe("resolved");
    expect(await retryStuck(deps, meera, id)).toMatchObject({ ok: false, problem: expect.stringContaining("already dealt with") });
  });

  it("can be given up, but only when the TMS can tell that it was not done", async () => {
    const { chat, deps, meera, id, tms, writes, last } = await createStuck();
    const before = await chat.messages();
    tms.faults.next("GET", /shipments/, "hang_before", 99);
    expect(await giveUpStuck({ ...deps, patienceMs: 700 }, meera, id)).toMatchObject({ ok: false, problem: expect.stringContaining("may have been done after all") });
    tms.faults.clear();
    expect(await giveUpStuck(deps, meera, id)).toMatchObject({ ok: true });
    expect((await writes()).map((write) => write.errorCode)).toEqual(["GIVEN_UP", "GIVEN_UP"]);
    expect(await chat.messages()).toHaveLength(before.length);
    // The parcel is free again.
    await takeOver(deps, meera, id);
    expect(await changeAsDesk(deps, meera, id, { action: "reattempt", date: "2026-12-26", slot: "morning" })).toMatchObject({ ok: true });
    expect(chat.bookings()).toBe(1);
    expect(await last()).toContain("tomorrow (Sat 26 Dec) in the morning");
  });

  it("is confirmed instead of given up when it did arrive", async () => {
    const { chat, deps, meera, id, tms, apiKey, writes, last } = await createStuck();
    const parcel = tms.shipment(apiKey, chat.awb);
    // Only the first of the two was done.
    const { payload } = (await writes())[0]!;
    Object.assign(parcel.address, { line1: payload.action === "address" && payload.line1, landmark: "City Mall" });
    expect(await giveUpStuck(deps, meera, id)).toMatchObject({ ok: true, note: expect.stringContaining("confirmed") });
    expect((await writes()).map(({ status, confirmedVia }) => [status, confirmedVia])).toEqual([["confirmed", "read_back"], ["rejected", null]]);
    expect(await last()).toBe("Thank you, your address is saved.");
    expect(chat.bookings()).toBe(0);
  });

  it("never gives up a STOP", async () => {
    const { chat, deps, meera, id, tms, db } = await createDesk();
    tms.faults.next("POST", /opt-out/, "hang_before", 99);
    await chat.say("STOP", { withinMs: 400 });
    await db.update(tmsWrites).set({ status: "needs_human", errorCode: "NO_ANSWER", leaseUntil: null });
    tms.faults.clear();
    expect(await giveUpStuck(deps, meera, id)).toMatchObject({ ok: false });
    const before = await chat.messages();
    expect(await retryStuck(deps, meera, id)).toMatchObject({ ok: true });
    expect(chat.truth().opted_out).toBe(true);
    expect(await chat.messages()).toHaveLength(before.length);
  });
});

describe("an automatic test run over the API", () => {
  it("is not disturbed by a person until it has been quiet for a minute", async () => {
    const world = await createChatWorld();
    const { db, tenant, chatDeps } = world;
    const [meera, chat] = [await world.person("meera"), await world.start(customer("en"), "eval")];
    await noteTestRun(db, tenant.id);
    expect(await takeOver(chatDeps, meera, chat.conversationId)).toMatchObject({ ok: false, problem: expect.stringContaining("automatic test") });
    expect(await testRunSecondsLeft(db, await chat.row())).toBeGreaterThan(50);
    // Our own customers have nothing to do with it.
    const own = await world.start(customer("en"), "web");
    expect(await takeOver(chatDeps, meera, own.conversationId)).toEqual(OK);

    await db.update(tenants).set({ lastTestAt: sql`now() - interval '61 seconds'` });
    expect(await takeOver(chatDeps, meera, chat.conversationId)).toEqual(OK);
    expect(await chat.say("yes")).toBe("");
  });
});
