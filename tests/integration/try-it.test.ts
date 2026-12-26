import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { loadCustomerChat, sayAsCustomer } from "@/chat/customer";
import { AT_MOST, startTestDelivery } from "@/chat/try-it";
import { conversations, messages, optOuts, shipments } from "@/db/schema";
import { createChatWorld } from "../support/chat";
import { FRIDAY } from "../support/pure-chat";

/** The public page where everybody can be the customer. */
async function openSite() {
  const world = await createChatWorld();
  const { db, chatDeps: deps, apiKey } = world;
  return {
    ...world,
    start: ({ withinMs = 10_000, ...choice }: { reason?: string; language?: "en" | "hinglish" | "hi" | "ta"; withinMs?: number } = {}) =>
      startTestDelivery(deps, { apiKey, reason: "ADDRESS_ISSUE", language: "en", ...choice }, { deadline: Date.now() + withinMs }),
    say: (shipmentId: string, text: string) =>
      sayAsCustomer(deps, shipmentId, { text, clientId: crypto.randomUUID() }, { deadline: Date.now() + 10_000 }),
    parcels: () => db.select().from(shipments),
  };
}

describe("a test delivery", () => {
  it("is a real parcel in the TMS, and its chat books like every other", async () => {
    const { start, say, db, parcels, tms, apiKey } = await openSite();
    const started = await start({ reason: "CUSTOMER_NOT_REACHABLE", language: "ta" });
    const [parcel] = await parcels();
    expect(started).toEqual({ shipmentId: parcel!.id });
    expect(await loadCustomerChat(db, parcel!.id, FRIDAY)).toMatchObject({ language: "ta", lines: [{ from: "agent", text: expect.stringContaining("வணக்கம்") }] });
    expect((await db.query.conversations.findFirst())!.channel).toBe("demo");
    await say(parcel!.id, "ஆம்");
    expect(tms.bookings(apiKey, parcel!.awb)).toBe(1);
  });

  it("comes about even when the TMS fails or loses its reply", async () => {
    const { start, tms, parcels } = await openSite();
    tms.faults.next("POST", /sandbox\/ndr/, "error_before");
    tms.faults.next("POST", /sandbox\/ndr/, "drop_after");
    expect(await start()).toHaveProperty("shipmentId");
    expect(await parcels()).toHaveLength(1);
  });

  it("says so when the TMS does not answer at all", async () => {
    const { start, tms, parcels } = await openSite();
    tms.faults.next("POST", /sandbox\/ndr/, "error_before", 1_000);
    expect(await start({ withinMs: 400 })).toEqual({ problem: expect.stringContaining("does not answer") });
    expect(await parcels()).toEqual([]);
  });

  it("can be stopped without silencing the next one. All parcels of the sandbox share one phone number", async () => {
    const { start, say, db } = await openSite();
    const first = await start();
    await say((first as { shipmentId: string }).shipmentId, "STOP");
    expect(await db.select().from(optOuts)).toEqual([]);
    const second = (await start()) as { shipmentId: string };
    expect((await loadCustomerChat(db, second.shipmentId, FRIDAY))!.lines).toHaveLength(1);
  });

  it("has to wait when too many people try at once", async () => {
    const { start, db } = await openSite();
    await start();
    const chat = (await db.query.conversations.findFirst())!;
    const more = Array.from({ length: AT_MOST.deliveries - 1 }, () => ({ ...chat, id: undefined, status: "superseded" as const }));
    await db.insert(conversations).values(more);
    expect(await start()).toEqual({ problem: expect.stringContaining("Many people") });
    expect(await db.select().from(messages).innerJoin(conversations, eq(messages.conversationId, conversations.id))).toHaveLength(1);
  });
});
