import { describe, expect, it } from "vitest";
import { callText, heard } from "@/ops/labels";
import { loadStory, recentChats, type StoryEntry } from "@/ops/story";
import { createChatWorld } from "../support/chat";

/** One line per entry, the way a person reads the page. */
const line = (entry: StoryEntry) => {
  if (entry.type === "message") return `${entry.sender}: ${entry.text.split("\n")[0]}`;
  if (entry.type === "event") return entry.summary;
  return `${entry.call.method} ${entry.call.route}: ${callText(entry.call).tone}`;
};

describe("the timeline of a parcel", () => {
  it("shows everything in order, also the reply the TMS lost", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    world.tms.faults.next("POST", /reattempt/, "drop_after");
    await chat.say("yes");

    const story = (await loadStory(world.db, (await chat.parcel()).id))!;
    expect(story.entries.map(line)).toEqual([
      "GET /v1/ndr?awb: good",
      "Delivery attempt 1 failed: Phone switched off, no answer at door",
      expect.stringMatching(/^agent: /),
      "customer: yes",
      "Re-attempt on Sat 26 Dec, evening: sending to the TMS",
      "POST /v1/shipments/{awb}/reattempt: wait",
      "GET /v1/shipments/{awb}: good",
      expect.stringContaining("the reply was lost, so we checked the parcel in the TMS"),
      "agent: Done! Your Kurta will come tomorrow (Sat 26 Dec) in the evening. Please keep ₹399 in cash ready.",
      "Solved",
    ]);
    expect(story).toMatchObject({ isTestRun: false, chat: { status: "resolved" }, failure: { attemptNo: 1 } });
  });

  it("explains each customer message: what we understood and which rule decided", async () => {
    const world = await createChatWorld();
    const chat = await world.start();
    await chat.say("kal shaam ko bhej do xyz");
    const story = (await loadStory(world.db, (await chat.parcel()).id))!;
    const message = story.entries.find((entry) => entry.type === "message" && entry.sender === "customer");
    if (message?.type !== "message" || !message.reading) throw new Error("There is no customer message");
    expect(heard(message.reading)).toEqual(["wants the parcel", "day: tomorrow", "time: evening", "not understood: xyz"]);
    expect(message.rule).toBe("customer wants something");
  });

  it("keeps older chats about the same parcel in the story", async () => {
    const world = await createChatWorld();
    const first = await world.start();
    const second = await world.startAgain(first.awb);
    const story = (await loadStory(world.db, (await first.parcel()).id))!;
    expect(story.entries.filter((entry) => entry.type === "message")).toHaveLength(2);
    expect(story.chat?.id).toBe(second.conversationId);
  });

  it("does not mix parcels", async () => {
    const world = await createChatWorld();
    const [one, two] = [await world.start(), await world.start()];
    await one.say("yes");
    const story = (await loadStory(world.db, (await two.parcel()).id))!;
    expect(story.entries.map((entry) => entry.type)).toEqual(["call", "event", "message"]);
    expect(await loadStory(world.db, "00000000-0000-4000-8000-000000000000")).toBeNull();
  });
});

describe("the list of conversations", () => {
  it("shows live chats, the latest change first, and finds one by its AWB", async () => {
    const world = await createChatWorld();
    const [one, two] = [await world.start(), await world.start()];
    await world.startAgain(two.awb);
    await one.say("yes");
    expect((await recentChats(world.db)).map((chat) => chat.awb)).toEqual([one.awb, two.awb]);
    expect((await recentChats(world.db, { awb: two.awb.slice(3, 9).toLowerCase() })).map((c) => c.awb)).toEqual([two.awb]);
    expect(await recentChats(world.db, { awb: "%" })).toEqual([]);
  });
});
