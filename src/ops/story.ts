import { and, asc, desc, eq, inArray, sql, type Column } from "drizzle-orm";
import { policyOf } from "@/chat/facts";
import type { Db } from "@/db/client";
import {
  aiCalls,
  conversations,
  messages,
  ndrEvents,
  opsUsers,
  shipments,
  timelineEvents,
  tmsCalls,
  type AiCall,
  type Message,
  type Trace,
} from "@/db/schema";

/**
 * The whole story of one parcel, in order: what the courier reported, every chat message and why the
 * agent answered it like that, every change in the TMS, and every single call that it took.
 */

export type StoryEntry = { id: string; at: Date } & (
  | { type: "message"; sender: Message["sender"]; text: string; trace: Trace; /** What the AI was asked about it, if it was. */ ai: AiCall | null }
  | { type: "event"; kind: string; actor: string; summary: string }
  | { type: "call"; call: typeof tmsCalls.$inferSelect }
);

/** Everything else is done by the agent, told by the TMS, or comes from the script that plays customers in the sandbox. */
export const isByAPerson = ({ actor }: { actor: string }) => !["agent", "tms", "script"].includes(actor);

/**
 * Postgres times have microseconds, JavaScript dates only milliseconds. A TMS call and its
 * confirmation can be closer together than that, and must not change places on the page.
 */
const exactTime = (at: Column) => sql<number>`(extract(epoch from ${at}) * 1000000)::float8`;

export async function loadStory(db: Db, shipmentId: string) {
  const shipment = await db.query.shipments.findFirst({ where: eq(shipments.id, shipmentId) });
  if (!shipment) return null;

  const chatIds = db.select({ id: conversations.id }).from(conversations).where(eq(conversations.shipmentId, shipmentId));
  const [failures, chats, events, said, asked, calls] = await Promise.all([
    db.select().from(ndrEvents).where(eq(ndrEvents.shipmentId, shipmentId)).orderBy(desc(ndrEvents.attemptedAt)),
    db
      .select({ chat: conversations, handler: { id: opsUsers.id, username: opsUsers.username } })
      .from(conversations)
      .leftJoin(opsUsers, eq(opsUsers.id, conversations.handledBy))
      .where(eq(conversations.shipmentId, shipmentId))
      .orderBy(desc(conversations.createdAt)),
    db
      .select({ event: timelineEvents, order: exactTime(timelineEvents.at) })
      .from(timelineEvents)
      .where(eq(timelineEvents.shipmentId, shipmentId))
      .orderBy(asc(timelineEvents.id)),
    db.select().from(messages).where(inArray(messages.conversationId, chatIds)),
    db.select().from(aiCalls).where(inArray(aiCalls.conversationId, chatIds)).orderBy(asc(aiCalls.id)),
    db
      .select({ call: tmsCalls, order: exactTime(tmsCalls.at) })
      .from(tmsCalls)
      .where(and(eq(tmsCalls.tenantId, shipment.tenantId), eq(tmsCalls.awb, shipment.awb)))
      .orderBy(asc(tmsCalls.id)),
  ]);

  const messageOf = new Map(said.map((message) => [message.id, message]));
  const askedAbout = new Map(asked.map((call) => [call.messageId, call]));
  const told = events.map(({ event, order }): { order: number; entry: StoryEntry } => {
    const base = { id: `event-${event.id}`, at: event.at };
    const message = messageOf.get(event.data.message_id as number);
    if (!message) return { order, entry: { ...base, type: "event", kind: event.kind, actor: event.actor, summary: event.summary } };
    const { sender, text, trace } = message;
    return { order, entry: { ...base, type: "message", sender, text, trace: trace ?? {}, ai: askedAbout.get(message.id) ?? null } };
  });
  const sent = calls.map(({ call, order }): { order: number; entry: StoryEntry } => ({
    order,
    entry: { id: `call-${call.id}`, at: call.at, type: "call", call },
  }));

  const live = chats.find(({ chat }) => chat.status !== "superseded");
  return {
    shipment,
    /** The latest failed attempt. */
    failure: failures[0] ?? null,
    /** The live chat, if there is one, and the person who has taken it over. */
    chat: live?.chat ?? null,
    handler: live?.handler ?? null,
    /** What the brand wants from the agent in this chat. */
    policy: await policyOf(db, live?.chat.channel ?? "web", shipment),
    entries: [...told, ...sent].sort((a, b) => a.order - b.order).map(({ entry }) => entry),
  };
}

export type Story = NonNullable<Awaited<ReturnType<typeof loadStory>>>;

/**
 * What belongs to the conversation itself: the messages, and what happened between them. How often we had to ask
 * the TMS is something for the full timeline.
 */
export function chatOnly(entries: StoryEntry[]): StoryEntry[] {
  return entries.filter((entry) => entry.type === "message" || (entry.type === "event" && entry.kind !== "write.saved"));
}
