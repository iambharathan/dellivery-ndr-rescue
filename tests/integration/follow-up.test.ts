import { describe, expect, it } from "vitest";
import { followUp } from "@/chat/follow-up";
import type { ChatDeps } from "@/chat/store";
import { createChatWorld } from "../support/chat";
import { warmUp } from "../support/world";

const WAIT = 120;

async function createQuietWorld() {
  const world = await createChatWorld();
  return {
    ...world,
    /** What the background job does every minute. */
    follow: (using: ChatDeps = world.chatDeps) => followUp(using, { waitMinutes: WAIT, deadline: Date.now() + 5_000 }),
    /** The same world at another time. Friday is the 25th. */
    at: (time: string, day = 25): ChatDeps => ({ ...world.chatDeps, now: () => new Date(`2026-12-${day}T${time}:00+05:30`) }),
  };
}

const NOBODY = { reminded: 0, handedOver: 0 };

describe("a customer who does not answer", () => {
  it("gets one reminder with the same question, then a person takes over", async () => {
    const world = await createQuietWorld();
    const chat = await world.start();

    await world.silentFor(WAIT - 1, chat);
    expect(await world.follow()).toEqual(NOBODY);

    await world.silentFor(WAIT + 1, chat);
    expect(await world.follow()).toEqual({ reminded: 1, handedOver: 0 });
    const [opener, reminder] = await chat.messages();
    expect(reminder).toMatchObject({ sender: "agent", trace: { rule: "no answer: one reminder" } });
    // The very offer of the first message, word for word.
    const question = /Shall we .*\?/.exec(opener!.text)?.[0];
    expect(question).toBeDefined();
    expect(reminder!.text).toContain(question);
    expect((await chat.row()).status).toBe("open");

    // The two hours start again with the reminder.
    expect(await world.follow()).toEqual(NOBODY);
    await world.silentFor(WAIT + 1, chat);
    expect(await world.follow()).toEqual({ reminded: 0, handedOver: 1 });
    expect((await chat.row()).status).toBe("needs_human");
    expect(await chat.messages()).toHaveLength(2);

    await world.silentFor(10 * WAIT, chat);
    expect(await world.follow()).toEqual(NOBODY);
    expect(await chat.messages()).toHaveLength(2);
    expect(chat.bookings()).toBe(0);
    expect(await chat.timeline()).toEqual([
      "ndr.received",
      "chat.agent",
      "chat.reminder",
      "chat.agent",
      "chat.no_answer",
      "chat.needs_human",
    ]);
  });

  it('can still say "yes", to the reminder and even after the ops team has it', async () => {
    const world = await createQuietWorld();
    const [prompt, late] = [await world.start(), await world.start()];
    await world.silentFor(WAIT + 1, prompt, late);
    await world.follow();
    expect(await prompt.say("yes")).toContain("Done!");
    expect(prompt.bookings()).toBe(1);

    await world.silentFor(WAIT + 1, prompt, late);
    expect(await world.follow()).toEqual({ reminded: 0, handedOver: 1 });
    expect(await late.say("yes")).toContain("Done!");
    expect(late.bookings()).toBe(1);
    expect((await late.row()).status).toBe("resolved");
  });

  it("gets one reminder in the whole chat, not one per question", async () => {
    const world = await createQuietWorld();
    const chat = await world.start();
    await world.silentFor(WAIT + 1, chat);
    await world.follow();
    await chat.say("Monday evening please");
    await world.silentFor(WAIT + 1, chat);
    expect(await world.follow()).toEqual({ reminded: 0, handedOver: 1 });
  });

  it("is asked in their own language, and about their own wish", async () => {
    const world = await createQuietWorld();
    const chat = await world.start();
    await chat.say("कल सुबह भेज दीजिए");
    await world.silentFor(WAIT + 1, chat);
    await world.follow();
    const reminder = (await chat.messages()).at(-1)!;
    expect(reminder.text).toMatch(/\p{Script=Devanagari}/u);
    expect(reminder.text).toContain("सुबह");
    await chat.say("हाँ");
    expect(chat.truth().next_attempt).toEqual({ date: "2026-12-26", slot: "morning" });
  });

  it("is not offered a slot that is over by now", async () => {
    const world = await createQuietWorld();
    const [sameDay, nextDay] = [await world.start(), await world.start()];
    expect(await sameDay.say("today afternoon")).toContain("today (Fri 25 Dec) in the afternoon");
    await world.silentFor(WAIT + 30, sameDay);
    await world.follow(world.at("17:30"));
    expect((await sameDay.messages()).at(-1)!.text).toContain("today (Fri 25 Dec) in the evening");

    expect(await nextDay.say("today evening")).toContain("today (Fri 25 Dec) in the evening");
    await world.silentFor(18 * 60, nextDay);
    await world.follow(world.at("09:05", 26));
    expect((await nextDay.messages()).at(-1)!.text).toContain("today (Sat 26 Dec) in the evening");
  });

  it("is not woken at night, but the ops team hears about them", async () => {
    const world = await createQuietWorld();
    const [fresh, reminded] = [await world.start(), await world.start()];
    await world.silentFor(WAIT + 1, reminded);
    await world.follow();
    await world.silentFor(WAIT + 1, fresh, reminded);
    expect(await world.follow(world.at("22:30"))).toEqual({ reminded: 0, handedOver: 1 });
    expect(await world.follow(world.at("06:30"))).toEqual(NOBODY);
    expect(await world.follow(world.at("09:01"))).toEqual({ reminded: 1, handedOver: 0 });
  });
});

describe("nobody is reminded for nothing", () => {
  it("leaves every chat alone that is no longer open", async () => {
    const world = await createQuietWorld();
    const booked = await world.start();
    await booked.say("yes");
    const angry = await world.start();
    await angry.say("you idiots, fuck off");
    const stopped = await world.start();
    await stopped.say("STOP");
    const withPerson = await world.start();
    await withPerson.say("I want to talk to a person");
    const restarted = await world.start();
    await world.startAgain(restarted.awb);
    const chats = [booked, angry, stopped, withPerson, restarted];
    expect(await Promise.all(chats.map(async (chat) => (await chat.row()).status))).toEqual([
      "resolved",
      "closed",
      "opted_out",
      "needs_human",
      "superseded",
    ]);
    await world.silentFor(10 * WAIT, ...chats);
    expect(await world.follow()).toEqual(NOBODY);
  });

  it("asks the TMS first: somebody may have settled it by phone", async () => {
    const world = await createQuietWorld();
    const [booked, optedOut] = [await world.start(), await world.start()];
    booked.truth().status = "REATTEMPT_SCHEDULED";
    booked.truth().next_attempt = { date: "2026-12-26", slot: "morning" };
    optedOut.truth().opted_out = true;
    await world.silentFor(WAIT + 1, booked, optedOut);
    expect(await world.follow()).toEqual(NOBODY);
    expect((await booked.row()).status).toBe("resolved");
    expect((await optedOut.row()).status).toBe("opted_out");
    for (const chat of [booked, optedOut]) expect(await chat.messages()).toHaveLength(1);
  });

  it("does not ask a customer again whose own message we never answered", async () => {
    const world = await createQuietWorld();
    const chat = await world.start();
    // Our server dies while it is reading the message.
    const dying: ChatDeps = { ...world.chatDeps, secondReader: () => Promise.reject(new Error("the server died")) };
    await expect(chat.say("blorp fnord quux", { using: dying })).rejects.toThrow("the server died");
    await world.silentFor(WAIT + 1, chat);
    expect(await world.follow()).toEqual({ reminded: 0, handedOver: 1 });
    expect((await chat.messages()).map((message) => message.sender)).toEqual(["agent", "customer"]);
    expect(await chat.timeline()).toContain("chat.left_unanswered");
  });
});

describe("when things go wrong", () => {
  it("sends one reminder when three jobs run at once", async () => {
    const world = await createQuietWorld();
    const chat = await world.start();
    await world.silentFor(WAIT + 1, chat);
    await warmUp(world.db);
    const done = await Promise.all([world.follow(), world.follow(), world.follow()]);
    expect(done.reduce((sum, { reminded }) => sum + reminded, 0)).toBe(1);
    expect(await chat.messages()).toHaveLength(2);
  });

  it("tries again next minute when the TMS does not answer", async () => {
    const world = await createQuietWorld();
    const chat = await world.start();
    await world.silentFor(WAIT + 1, chat);
    world.tms.faults.next("GET", /shipments/, "hang_before", 99);
    expect(await followUp(world.chatDeps, { waitMinutes: WAIT, deadline: Date.now() + 700 })).toEqual(NOBODY);
    expect(await chat.messages()).toHaveLength(1);
    world.tms.faults.clear();
    expect(await world.follow()).toEqual({ reminded: 1, handedOver: 0 });
  });
});
