import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { takeOver } from "@/chat/desk";
import { conversations, timelineEvents, tmsWrites } from "@/db/schema";
import { countWaiting, filterChoices, listChats, PAGE_SIZE, readFilters } from "@/ops/chats";
import { pulse } from "@/chat/pulse";
import { createChatWorld } from "../support/chat";

const customer = (name: string, preferred_language = "en", phone = "9840012345") => ({ customer: { name, phone, preferred_language } });

async function createList() {
  const world = await createChatWorld();
  const { db } = world;
  const list = (query: Record<string, unknown> = {}) => listChats(db, readFilters(query));
  return { ...world, list, names: async (query: Record<string, unknown> = {}) => (await list(query)).chats.map((chat) => chat.customerName) };
}

describe("the list of conversations", () => {
  it("puts every chat under exactly one tab", async () => {
    const { start, person, chatDeps, list, names, db, tms } = await createList();
    await start(customer("Open"));
    await (await start(customer("Solved"))).say("yes");
    await (await start(customer("Ended"))).say("STOP");
    await (await start(customer("Waiting"))).say("let me talk to a person");
    // A person has the chat, whatever else is true for it.
    const taken = await start(customer("Taken"), "web");
    await taken.say("let me talk to a person");
    await takeOver(chatDeps, await person("meera"), taken.conversationId);
    // The chat is over, but the TMS never heard the STOP.
    const unheard = await start(customer("Unheard"));
    tms.faults.next("POST", /opt-out/, "hang_before", 99);
    await unheard.say("STOP", { withinMs: 300 });
    await db.update(tmsWrites).set({ status: "needs_human" }).where(eq(tmsWrites.shipmentId, (await unheard.parcel()).id));

    expect((await list()).counts).toEqual({ needs_person: 2, with_person: 1, agent: 1, solved: 1, ended: 1 });
    expect((await list()).all).toBe(6);
    expect(await names({ view: "needs_person" })).toEqual(["Waiting", "Unheard"]);
    expect((await list({ view: "with_person" })).chats).toMatchObject([{ customerName: "Taken", handledBy: "meera", view: "with_person" }]);
    expect(await names({ view: "agent" })).toEqual(["Open"]);
    expect(await names({ view: "solved" })).toEqual(["Solved"]);
    expect(await names({ view: "ended" })).toEqual(["Ended"]);
    expect(await countWaiting(db)).toBe(2);
  });

  it("begins with the customer who has waited longest for a person, and otherwise with the latest news", async () => {
    const { start, names, db } = await createList();
    for (const [name, minutes] of [["Second", 20], ["First", 90], ["Third", 1]] as const) {
      const chat = await start(customer(name));
      await chat.say("call me please");
      await db
        .update(timelineEvents)
        .set({ at: sql`now() - ${minutes} * interval '1 minute'` })
        .where(eq(timelineEvents.shipmentId, (await chat.parcel()).id));
    }
    expect(await names({ view: "needs_person" })).toEqual(["First", "Second", "Third"]);
    expect(await names()).toEqual(["Third", "First", "Second"]);
  });

  it("shows the last message, and one row per parcel after a new start", async () => {
    const { start, startAgain, list } = await createList();
    const chat = await start(customer("Priya"));
    expect((await list()).chats).toMatchObject([{ lastSender: "agent" }]);
    await startAgain(chat.awb);
    expect(await list()).toMatchObject({ all: 1 });
  });

  it("filters, searches, and counts what it has found", async () => {
    const { start, list, names, db } = await createList();
    await start({ ...customer("Priya Sharma", "ta", "9840011111"), brand: "boAt", reason_code: "ADDRESS_ISSUE" }, "web");
    await start({ ...customer("Ravi Kumar", "en", "9840022222"), brand: "Wakefit" });
    const { awb } = await start({ ...customer("100% Cotton", "hi", "9840033333"), brand: "Wakefit" }, "demo");

    expect(await names({ brand: "boAt" })).toEqual(["Priya Sharma"]);
    expect(await names({ language: "ta" })).toEqual(["Priya Sharma"]);
    expect(await names({ reason: "ADDRESS_ISSUE" })).toEqual(["Priya Sharma"]);
    expect(await names({ channel: "eval" })).toEqual(["Ravi Kumar"]);
    expect((await list({ brand: "Wakefit", view: "agent" })).counts).toMatchObject({ agent: 2, solved: 0 });
    expect(await filterChoices(db)).toEqual({ brands: ["Wakefit", "boAt"], reasons: ["ADDRESS_ISSUE", "CUSTOMER_NOT_REACHABLE"] });

    expect(await names({ search: "priya" })).toEqual(["Priya Sharma"]);
    expect(await names({ search: awb.slice(3, 9) })).toEqual(["100% Cotton"]);
    expect(await names({ search: "22222" })).toEqual(["Ravi Kumar"]);
    // Three digits of a number say nothing, and "%" is only a sign.
    expect(await names({ search: "984" })).not.toContain("Ravi Kumar");
    expect(await names({ search: "0%" })).toEqual(["100% Cotton"]);
  });

  it("comes in pages", async () => {
    const { start, list, db } = await createList();
    const first = await start(customer("One"));
    const row = await first.row();
    // Enough copies of the same chat. The database allows only one live chat per parcel, so each needs its own.
    await db.execute(sql`
      with copies as (
        insert into shipments (tenant_id, awb, brand, status, cod_amount, payment_mode, customer_name, customer_phone, address_line1, city, pincode, items)
        select tenant_id, awb || '-' || n, brand, status, cod_amount, payment_mode, customer_name, customer_phone, address_line1, city, pincode, items
        from shipments, generate_series(1, ${PAGE_SIZE}) n returning id, tenant_id
      )
      insert into conversations (tenant_id, shipment_id, ndr_event_id, channel, status, language, state)
      select copies.tenant_id, copies.id, ${row.ndrEventId}, 'eval', 'open', 'en', '{}'::jsonb from copies`);
    const [one, two] = [await list(), await list({ page: "2" })];
    expect([one.total, one.chats.length, two.chats.length]).toEqual([PAGE_SIZE + 1, PAGE_SIZE, 1]);
    expect(new Set([...one.chats, ...two.chats].map((chat) => chat.id)).size).toBe(PAGE_SIZE + 1);
  });

  it("ignores nonsense in the address bar", () => {
    const nothing = readFilters({});
    expect(readFilters({ view: "x", language: "fr", page: "-3", channel: ["web", "eval"], reason: ["a"], search: { a: 1 }, foo: "bar" })).toEqual(nothing);
    expect(readFilters({ view: "agent", page: "2", search: "  priya " })).toEqual({ ...nothing, view: "agent", page: 2, search: "priya" });
  });
});

describe("the pulse", () => {
  it("changes with every step of a chat, and with nothing else", async () => {
    const { start, db, chatDeps, person } = await createList();
    const [chat, other] = [await start(customer("Priya"), "web"), await start(customer("Ravi"), "web")];
    const { id } = await chat.parcel();
    const seen = [await pulse(db, id)];
    expect(await pulse(db, id)).toBe(seen[0]);
    await other.say("yes");
    expect(await pulse(db, id)).toBe(seen[0]);

    const all = await pulse(db);
    const step = async () => seen.push(await pulse(db, id));
    await chat.say("tomorrow evening");
    await step();
    await takeOver(chatDeps, await person("meera"), chat.conversationId);
    await step();
    await chat.say("hello?");
    await step();
    await db.update(conversations).set({ handledBy: null, updatedAt: sql`now()` }).where(eq(conversations.id, chat.conversationId));
    await step();
    expect(new Set(seen).size).toBe(5);
    expect(await pulse(db)).not.toBe(all);
  });
});
