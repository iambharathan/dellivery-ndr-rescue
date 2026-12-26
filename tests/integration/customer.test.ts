import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { customerToken, loadCustomerChat, MAX_MESSAGES, parcelOf, sayAsCustomer } from "@/chat/customer";
import { takeOver, writeAsDesk } from "@/chat/desk";
import { messages, type Conversation } from "@/db/schema";
import { sign } from "@/lib/crypto";
import type { FakeNdr } from "../../fake-tms/server";
import { createChatWorld } from "../support/chat";
import { FRIDAY } from "../support/pure-chat";

/** The page behind the link, as the customer's phone uses it. */
async function openPage(ndr: Partial<FakeNdr> = {}, channel: Conversation["channel"] = "web") {
  const world = await createChatWorld();
  const chat = await world.start(ndr, channel);
  const { id } = await chat.parcel();
  return {
    ...world,
    chat,
    page: () => loadCustomerChat(world.db, id, FRIDAY),
    /** Messages of the customer that are in the database, but that nobody has read. */
    saved: (...rows: { text: string; clientId?: string }[]) =>
      world.db
        .insert(messages)
        .values(rows.map((row) => ({ ...row, tenantId: world.tenant.id, conversationId: chat.conversationId, sender: "customer" as const }))),
    send: (text: string, clientId: string = randomUUID()) =>
      sayAsCustomer(world.chatDeps, id, { text, clientId }, { deadline: Date.now() + 10_000 }),
  };
}

const NEEDS_ADDRESS = {
  reason_code: "ADDRESS_ISSUE",
  courier_remark: "Address incomplete",
  address: { line1: "108, Civil Lines", city: "Mumbai", pincode: "400013" },
};

describe("the link in our message", () => {
  const secret = Buffer.alloc(32, 7).toString("base64");
  const [mine, other] = [randomUUID(), randomUUID()];

  it("opens its own parcel", () => expect(parcelOf(customerToken(mine, secret), secret)).toBe(mine));

  it.each([
    ["another parcel with my signature", customerToken(mine, secret).replace(mine, other)],
    ["no signature", mine],
    ["an empty one", `${mine}.`],
    ["a signature that we made for something else", `${mine}.${sign(mine, "session", secret)}`],
    ["somebody else's secret", customerToken(mine, Buffer.alloc(32, 8).toString("base64"))],
    ["nothing at all", ""],
  ])("does not open with %s", (_, token) => expect(parcelOf(token, secret)).toBeNull());
});

describe("the customer's page", () => {
  it("shows the talk, and never the name of the person who writes for us", async () => {
    const { page, send, person, chat, chatDeps } = await openPage();
    await send("Where is my parcel?");
    const meera = await person("meera");
    await takeOver(chatDeps, meera, chat.conversationId);
    await writeAsDesk(chatDeps, meera, chat.conversationId, { text: "Good morning, how can I help?" });
    const shown = (await page())!;
    expect(shown.lines.map((line) => line.from)).toEqual(["agent", "customer", "agent", "team"]);
    expect(JSON.stringify(shown)).not.toContain("meera");
  });

  it("offers answers to tap while the agent waits for one, and only then", async () => {
    const { page, send, person, chat, chatDeps } = await openPage();
    const labels = async () => (await page())!.answers.map(({ answers }) => answers.map(({ label }) => label).join(", "));
    expect(await labels()).toEqual(["Yes, Another time"]);
    await send("Another time");
    // Today is a Friday, and nobody delivers on Sundays.
    expect((await page())!.answers.map(({ title }) => title)).toEqual(["tomorrow (Sat 26 Dec)", "Mon 28 Dec"]);
    expect(await labels()).toEqual(["morning, afternoon, evening", "morning, afternoon, evening"]);

    const ravi = await person("ravi");
    await takeOver(chatDeps, ravi, chat.conversationId);
    // A person reads the next message, not the rules that know the buttons.
    expect(await labels()).toEqual([]);
  });

  it("ends with a STOP", async () => {
    const { page, send } = await openPage();
    await send("STOP");
    const stopped = (await page())!;
    expect(stopped).toMatchObject({ hasStopped: true, answers: [], isTyping: false });
    await send("Hello?");
    expect((await page())!.lines.map((line) => line.from)).toEqual(["agent", "customer", "agent", "customer"]);
  });

  it("goes on when the delivery fails again: it is one talk about one parcel", async () => {
    const { page, send, tms, apiKey, chat, startAgain } = await openPage();
    await send("yes");
    tms.addNdr(apiKey, { awb: chat.awb, attempt_no: 3, attempted_at: FRIDAY.toISOString() });
    await startAgain(chat.awb, "web");
    const { lines } = (await page())!;
    expect(lines.map((line) => line.from)).toEqual(["agent", "customer", "agent", "agent"]);
  });

  it("does not exist for the test runs over the API", async () => {
    const { page, send, chat } = await openPage({}, "eval");
    expect(await page()).toBeNull();
    expect(await send("yes")).toBe("no_chat");
    expect(chat.bookings()).toBe(0);
  });

  it("changes its pulse with every message, so the phone asks for nothing in between", async () => {
    const { page, send } = await openPage();
    const before = (await page())!.pulse;
    expect((await page())!.pulse).toBe(before);
    await send("hello");
    expect((await page())!.pulse).not.toBe(before);
  });
});

describe("a message that the phone sends twice, because our answer got lost", () => {
  it("is answered once", async () => {
    const { send, chat } = await openPage();
    const id = randomUUID();
    expect(await send("yes", id)).toBe("received");
    const before = await chat.messages();
    expect(await send("yes", id)).toBe("received");
    expect(await chat.messages()).toEqual(before);
    expect(chat.bookings()).toBe(1);
  });

  it("is answered once when both arrive together", async () => {
    const { send, chat } = await openPage();
    const id = randomUUID();
    await Promise.all([send("yes", id), send("yes", id)]);
    expect(await chat.messages()).toHaveLength(3);
    expect(chat.bookings()).toBe(1);
  });

  it("does not say yes to our next question, which the customer has never seen", async () => {
    const { send, chat, page } = await openPage(NEEDS_ADDRESS);
    await send("Flat 302, Lake View Apartments, MG Road, near City Mall, 411021");
    const id = randomUUID();
    await send("yes", id);
    // The new address is saved, and now we ask about the day.
    expect((await page())!.lines.at(-1)!.text).toContain("Shall we deliver it");
    await send("yes", id);
    expect(chat.bookings()).toBe(0);
    await send("yes");
    expect(chat.bookings()).toBe(1);
  });

  it("is read at the second time, if the server died right after it was saved", async () => {
    const { send, saved, chat } = await openPage();
    const clientId = randomUUID();
    await saved({ text: "yes", clientId });
    await send("yes", clientId);
    expect(chat.bookings()).toBe(1);
    expect(await chat.messages()).toHaveLength(3);
  });
});

it("stops listening to somebody who writes without end", async () => {
  const { send, saved, chat } = await openPage();
  await saved(...Array.from({ length: MAX_MESSAGES }, () => ({ text: "hi" })));
  expect(await send("hi")).toBe("too_many");
  expect(await chat.messages()).toHaveLength(MAX_MESSAGES + 1);
});
