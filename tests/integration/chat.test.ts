import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { receiveMessage, startConversation } from "@/chat/converse";
import { timelineEvents } from "@/db/schema";
import { heard } from "@/ops/labels";
import { TRIES_IN_A_ROW } from "@/tms/client";
import { createChatWorld } from "../support/chat";
import { warmUp } from "../support/world";

const ADDRESS = "The address is wrong. It is Flat 302, Shanti Apartments, near SBI ATM, pincode 560038";

describe("one rescue, from the first message to the TMS", () => {
  it("contacts, reads back, books, and keeps the whole story", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    expect(chat.opener).toHaveLength(1);
    expect(chat.opener[0]).toContain("Wakefit");

    expect(await chat.say("Sorry, please come tomorrow morning")).toContain("tomorrow (Sat 26 Dec) in the morning");
    expect(chat.bookings()).toBe(0);

    expect(await chat.say("Yes, correct")).toContain("Done!");
    expect(chat.truth().next_attempt).toEqual({ date: "2026-12-26", slot: "morning" });
    expect(chat.bookings()).toBe(1);

    const row = await chat.row();
    expect(row).toMatchObject({ status: "resolved", accepted: null, leaseToken: null, language: "en" });
    expect(row.resolvedAt).not.toBeNull();
    expect(await chat.timeline()).toEqual([
      "ndr.received",
      "chat.agent",
      "chat.customer",
      "chat.agent",
      "chat.customer",
      "write.saved",
      "write.confirmed",
      "chat.agent",
      "chat.resolved",
    ]);
  });

  it("keeps what the agent understood, and why it acted, next to each message", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await chat.say("kal shaam ko bhej do");
    const [, asked, answered] = await chat.messages();
    expect(asked).toMatchObject({
      sender: "customer",
      text: "kal shaam ko bhej do",
      trace: { rule: "customer wants something", reading: { language: "hinglish", slot: "evening", day: { kind: "in_days", days: 1 } } },
    });
    // In English too, for whoever on the desk does not know Hindi.
    expect(answered).toMatchObject({ sender: "agent", trace: { says: ["ask: yes_no"], english: expect.stringContaining("tomorrow (Sat 26 Dec) in the evening") } });
  });

  it("remembers from message to message which time does not suit", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    expect(await chat.say("kal nahi")).toContain("Mon 28 Dec");
    await chat.say("shaam ko");
    await chat.say("haan");
    expect(chat.truth().next_attempt).toEqual({ date: "2026-12-28", slot: "evening" });
    const [, refusal] = await chat.messages();
    expect(heard(refusal!.trace!.reading!)).toEqual(["no", "does not suit: tomorrow"]);
  });

  it("keeps the words of the customer out of the timeline", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await chat.say(ADDRESS);
    const { id } = await chat.parcel();
    const rows = await world.db.select().from(timelineEvents).where(eq(timelineEvents.shipmentId, id));
    expect(JSON.stringify(rows)).not.toMatch(/Shanti|560038|Customer 1|9000000000/);
  });

  it("answers in the customer's language, and switches with them", async () => {
    const world = await createChatWorld();
    const chat = await world.start({ customer: { name: "Kavya", phone: "9000000000", preferred_language: "ta" } });
    expect(chat.opener[0]).toMatch(/\p{Script=Tamil}/u);
    expect(await chat.say("Please talk to me in English. Come tomorrow evening")).toContain("in the evening");
    expect((await chat.row()).language).toBe("en");
  });
});

describe("one yes, one booking", () => {
  it.each(["drop_after", "error_after", "hang_after"] as const)("when the TMS books it but the reply is lost (%s)", async (fault) => {
    const world = await createChatWorld();
    const chat = await world.start();
    world.tms.faults.next("POST", /reattempt/, fault);
    expect(await chat.say("yes")).toContain("Done!");
    expect(chat.bookings()).toBe(1);
  });

  it("when the customer says yes twice", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await chat.say("yes");
    expect(await chat.say("yes")).toContain("All set");
    expect(chat.bookings()).toBe(1);
  });

  it("when ten messages arrive at the same moment", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await warmUp(world.db);
    const answers = await Promise.all(Array.from({ length: 10 }, () => chat.say("yes")));
    expect(answers.filter((answer) => answer.includes("Done!"))).toHaveLength(1);
    expect(answers.filter((answer) => answer.includes("All set"))).toHaveLength(9);
    expect(chat.bookings()).toBe(1);
  });

  it("books address and slot from one yes, in this order", async () => {
    const world = await createChatWorld();
    const chat = await world.start({ reason_code: "ADDRESS_ISSUE" });
    await chat.say(`${ADDRESS}. Come tomorrow evening`);
    expect(await chat.say("Yes, correct")).toContain("in the evening");
    expect(chat.truth()).toMatchObject({
      status: "REATTEMPT_SCHEDULED",
      address: { line1: "Flat 302, Shanti Apartments", landmark: "SBI ATM", city: "Bengaluru", pincode: "560038" },
      next_attempt: { date: "2026-12-26", slot: "evening" },
    });
  });

  it("does not try the second change when the first one is stuck", async () => {
    const world = await createChatWorld();
    const chat = await world.start({ reason_code: "ADDRESS_ISSUE" });
    await chat.say(`${ADDRESS}. Come tomorrow evening`);
    world.tms.faults.next("POST", /shipments/, "error_before", 1_000);

    expect(await chat.say("Yes, correct", { withinMs: 60_000 })).toContain("has not confirmed it yet");

    const sent = world.tms.requests.flatMap(({ method, path }) => (method === "POST" ? [path.split("/").at(-1)] : []));
    expect(sent).toEqual(Array(TRIES_IN_A_ROW).fill("address"));
    expect(chat.bookings()).toBe(0);
  });

  it("does not send the courier when the new address was refused", async () => {
    const world = await createChatWorld();
    const chat = await world.start({ reason_code: "ADDRESS_ISSUE" });
    // The pincode cannot be checked in time, so only the write finds out that nobody delivers there.
    world.tms.faults.next("GET", /pincodes/, "hang_before", 99);
    await chat.say("Flat 9, Rose Apartments, near the temple, 560001. Come tomorrow evening", { withinMs: 600 });
    world.tms.faults.clear();
    expect(await chat.say("yes")).toContain("560001");
    expect(chat.bookings()).toBe(0);
    expect((await chat.row()).state.question).toEqual({ ask: "pincode" });
  });
});

describe("no chat goes round in circles", () => {
  // The database gives the keys of a stored question back in another order, so this must not depend on it.
  it("counts the second yes to the same question, also after a trip through the database", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    const unclear = "yes, grandma opens the door";
    expect(await chat.say(unclear)).toContain("Reply YES");
    expect(chat.bookings()).toBe(0);
    expect((await chat.row()).state.again).toEqual({ times: 1, heardYes: true });

    expect(await chat.say(unclear)).toContain("Done!");
    expect(chat.bookings()).toBe(1);
  });

  it("gives the chat to a person when the same question brings nothing", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    for (let i = 0; i < 5; i++) await chat.say("who won the match?");
    expect(await chat.row()).toMatchObject({ status: "needs_human" });
    expect(chat.bookings()).toBe(0);
  });
});

describe("pincodes", () => {
  it("asks the TMS before it accepts one, and remembers the answer", async () => {
    const world = await createChatWorld();
    const chat = await world.start({ reason_code: "ADDRESS_ISSUE" });
    expect(await chat.say("Flat 9, Rose Apartments, near the temple, 560001")).toContain("we do not deliver to pincode 560001");
    expect(await chat.say("then use 560038")).toContain("560038");

    const other = await world.start({ reason_code: "ADDRESS_ISSUE" });
    await other.say("Flat 9, Rose Apartments, near the temple, 560001");
    const checks = world.tms.requests.filter((request) => request.path.includes("/pincodes/"));
    expect(checks.map((check) => check.path)).toEqual(["/v1/pincodes/560001", "/v1/pincodes/560038"]);
  });
});

describe("when the TMS does not answer at all", () => {
  it("tells the truth, finishes in the background, and then writes to the customer", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    world.tms.faults.next("POST", /reattempt/, "hang_before", 99);
    const answer = await chat.say("yes", { withinMs: 700 });
    expect(answer).not.toContain("Done!");
    expect(answer).toContain("not confirmed");
    expect((await chat.row()).status).toBe("open");

    // Nothing changes while the TMS is still silent, and the customer is not told twice.
    expect(await world.sweep({ withinMs: 700 })).toBe(0);

    world.tms.faults.clear();
    expect(await world.sweep()).toBe(1);
    expect((await chat.messages()).at(-1)).toMatchObject({ sender: "agent", text: expect.stringContaining("Done!") });
    expect(await chat.row()).toMatchObject({ status: "resolved", accepted: null });
    expect(chat.bookings()).toBe(1);
    expect(await world.sweep()).toBe(0);
  });

  it("does not take a yes for an answer to a question the customer has not seen", async () => {
    const world = await createChatWorld();
    const chat = await world.start({ reason_code: "ADDRESS_ISSUE" });
    await chat.say(ADDRESS);
    world.tms.faults.next("POST", /address/, "hang_before", 99);
    await chat.say("yes", { withinMs: 700 });
    world.tms.faults.clear();

    // This "yes" repeats the one above. Our next question, about the day, only comes now.
    const answer = await chat.say("yes");
    expect(answer).toContain("Shall we deliver it");
    expect(chat.truth().address.pincode).toBe("560038");
    expect(chat.bookings()).toBe(0);
    await chat.say("yes");
    expect(chat.bookings()).toBe(1);
  });

  it("still hears a new wish that crossed our report", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await chat.say("tomorrow morning");
    world.tms.faults.next("POST", /reattempt/, "hang_before", 99);
    await chat.say("yes", { withinMs: 700 });
    world.tms.faults.clear();
    const answer = await chat.say("actually, evening is better");
    expect(answer).toMatch(/Done![^]*morning[^]*Please check[^]*evening/);
    await chat.say("yes");
    expect(chat.truth().next_attempt).toEqual({ date: "2026-12-26", slot: "evening" });
    expect(chat.bookings()).toBe(2);
  });
});

describe("when our server dies", () => {
  /** The server "dies" as soon as it wants to talk to the TMS: after the yes was saved. */
  const dyingServer = (world: Awaited<ReturnType<typeof createChatWorld>>) => ({
    ...world.chatDeps,
    tmsFor: () => Promise.reject(new Error("server died")),
  });

  it("the next message finishes the job", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await expect(chat.say("yes", { using: dyingServer(world) })).rejects.toThrow("server died");
    expect(chat.bookings()).toBe(0);
    expect((await chat.row()).accepted).not.toBeNull();

    expect(await chat.say("hello?")).toContain("Done!");
    expect(chat.bookings()).toBe(1);
    expect((await chat.messages()).filter((m) => m.sender === "agent")).toHaveLength(2);
  });

  it("the background job finishes it, when the customer writes nothing more", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await expect(chat.say("yes", { using: dyingServer(world) })).rejects.toThrow("server died");
    expect(await world.sweep()).toBe(1);
    expect(chat.bookings()).toBe(1);
    expect((await chat.row()).status).toBe("resolved");
  });
});

describe("STOP", () => {
  it("reaches the TMS, and nothing is ever sent again", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    const goodbye = await chat.say("STOP");
    expect(goodbye).toContain("not send you any more messages");
    expect(chat.truth().opted_out).toBe(true);
    expect(await chat.say("hello")).toBe("");
    expect(await chat.say("come tomorrow morning")).toBe("");
    expect((await world.startAgain(chat.awb)).opener).toEqual([]);
    expect(await world.sweep()).toBe(0);
  });

  it("does not wait for a slow TMS: we are silent from that moment on", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    world.tms.faults.next("POST", /./, "hang_before", 999);
    await chat.say("yes", { withinMs: 700 });
    await chat.say("STOP", { withinMs: 700 });
    expect((await chat.row()).status).toBe("opted_out");
    expect(await chat.say("hello?")).toBe("");

    world.tms.faults.clear();
    const before = (await chat.messages()).length;
    await world.sweep();
    // Both the delivery they agreed to and the opt-out arrive, in this order, without another word.
    expect(chat.truth()).toMatchObject({ opted_out: true, next_attempt: { date: "2026-12-26" } });
    expect(chat.bookings()).toBe(1);
    expect((await chat.messages()).length).toBe(before);
  });
});

describe("starting a chat", () => {
  it("replaces the older chat about the same parcel, which then stays silent", async () => {
    const world = await createChatWorld();
    const first = await world.start();
    const second = await world.startAgain(first.awb);
    expect(await first.say("yes")).toBe("");
    expect((await first.row()).status).toBe("superseded");
    await second.say("yes");
    expect(second.bookings()).toBe(1);
  });

  it("knows when the parcel is already booked, and offers to change it", async () => {
    const world = await createChatWorld();
    const first = await world.start();
    await first.say("yes");
    const second = await world.startAgain(first.awb);
    expect(second.opener[0]).toContain("tomorrow (Sat 26 Dec) in the");
    expect((await second.row()).status).toBe("resolved");
    await second.say("Monday afternoon please");
    await second.say("yes");
    expect(second.truth().next_attempt).toEqual({ date: "2026-12-28", slot: "afternoon" });
  });

  it("returns null for a parcel or a chat nobody knows", async () => {
    const world = await createChatWorld();
    const deadline = Date.now() + 5_000;
    const unknown = { tenantId: world.tenant.id, awb: "DLV-NOBODY", channel: "eval" } as const;
    expect(await startConversation(world.chatDeps, unknown, { deadline })).toBeNull();
    const nobody = { conversationId: "00000000-0000-4000-8000-000000000000", text: "hi" };
    expect(await receiveMessage(world.chatDeps, nobody, { deadline })).toBeNull();
  });
});
