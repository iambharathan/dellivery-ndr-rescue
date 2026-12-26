import { and, asc, desc, eq, ilike, inArray, ne, sql, type Column } from "drizzle-orm";
import type { Reading } from "@/agent/reading";
import type { Db } from "@/db/client";
import { conversations, messages, ndrEvents, shipments, tenants, timelineEvents, tmsCalls } from "@/db/schema";

/**
 * The whole story of one parcel, in order: what the courier reported, every chat message and why the
 * agent answered it like that, every change in the TMS, and every single call that it took.
 */

export type StoryEntry = { id: string; at: Date } & (
  | {
      type: "message";
      sender: "customer" | "agent" | "ops";
      text: string;
      reading: Reading | null;
      /** Our own rules, or the AI where the rules could not read it to the end. */
      readBy: "rules" | "ai" | null;
      rule: string | null;
    }
  | { type: "event"; kind: string; summary: string }
  | { type: "call"; call: typeof tmsCalls.$inferSelect }
);

/**
 * Postgres times have microseconds, JavaScript dates only milliseconds. A TMS call and its
 * confirmation can be closer together than that, and must not change places on the page.
 */
const exactTime = (at: Column) => sql<number>`(extract(epoch from ${at}) * 1000000)::float8`;

export async function loadStory(db: Db, shipmentId: string) {
  const shipment = await db.query.shipments.findFirst({ where: eq(shipments.id, shipmentId) });
  if (!shipment) return null;

  const chatIds = db.select({ id: conversations.id }).from(conversations).where(eq(conversations.shipmentId, shipmentId));
  const [tenant, failures, chats, events, said, calls] = await Promise.all([
    db.query.tenants.findFirst({ where: eq(tenants.id, shipment.tenantId), columns: { kind: true } }),
    db.select().from(ndrEvents).where(eq(ndrEvents.shipmentId, shipmentId)).orderBy(desc(ndrEvents.attemptedAt)),
    db.select().from(conversations).where(eq(conversations.shipmentId, shipmentId)).orderBy(desc(conversations.createdAt)),
    db
      .select({ event: timelineEvents, order: exactTime(timelineEvents.at) })
      .from(timelineEvents)
      .where(eq(timelineEvents.shipmentId, shipmentId))
      .orderBy(asc(timelineEvents.id)),
    db.select().from(messages).where(inArray(messages.conversationId, chatIds)),
    db
      .select({ call: tmsCalls, order: exactTime(tmsCalls.at) })
      .from(tmsCalls)
      .where(and(eq(tmsCalls.tenantId, shipment.tenantId), eq(tmsCalls.awb, shipment.awb)))
      .orderBy(asc(tmsCalls.id)),
  ]);

  const messageOf = new Map(said.map((message) => [message.id, message]));
  const told = events.map(({ event, order }): { order: number; entry: StoryEntry } => {
    const base = { id: `event-${event.id}`, at: event.at };
    const message = messageOf.get(event.data.message_id as number);
    if (!message) return { order, entry: { ...base, type: "event", kind: event.kind, summary: event.summary } };
    const { reading = null, readBy = null, rule = null } = (message.trace ?? {}) as {
      reading?: Reading;
      readBy?: "rules" | "ai";
      rule?: string;
    };
    return { order, entry: { ...base, type: "message", sender: message.sender, text: message.text, reading, readBy, rule } };
  });
  const sent = calls.map(({ call, order }): { order: number; entry: StoryEntry } => ({
    order,
    entry: { id: `call-${call.id}`, at: call.at, type: "call", call },
  }));

  return {
    shipment,
    isTestRun: tenant?.kind === "eval",
    /** The latest failed attempt. */
    failure: failures[0] ?? null,
    /** The live chat, if there is one. */
    chat: chats.find((chat) => chat.status !== "superseded") ?? null,
    entries: [...told, ...sent].sort((a, b) => a.order - b.order).map(({ entry }) => entry),
  };
}

/** The chats that moved last. With a search text, those whose AWB contains it. */
export function recentChats(db: Db, { awb = "", limit = 50 }: { awb?: string; limit?: number } = {}) {
  const isLive = ne(conversations.status, "superseded");
  const pattern = `%${awb.replace(/[%_\\]/g, "\\$&")}%`;
  return db
    .select({
      id: conversations.id,
      status: conversations.status,
      language: conversations.language,
      updatedAt: conversations.updatedAt,
      channel: conversations.channel,
      shipmentId: shipments.id,
      awb: shipments.awb,
      brand: shipments.brand,
      customerName: shipments.customerName,
      city: shipments.city,
      parcelStatus: shipments.status,
      nextAttemptDate: shipments.nextAttemptDate,
      nextAttemptSlot: shipments.nextAttemptSlot,
      reasonCode: ndrEvents.reasonCode,
    })
    .from(conversations)
    .innerJoin(shipments, eq(shipments.id, conversations.shipmentId))
    .innerJoin(ndrEvents, eq(ndrEvents.id, conversations.ndrEventId))
    .where(awb ? and(isLive, ilike(shipments.awb, pattern)) : isLive)
    .orderBy(desc(conversations.updatedAt))
    .limit(limit);
}
