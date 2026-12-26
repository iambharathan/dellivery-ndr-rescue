import { eq } from "drizzle-orm";
import type { Decision } from "@/agent/decide";
import type { Language } from "@/agent/language";
import { write, type Part } from "@/agent/messages";
import type { Reading } from "@/agent/reading";
import type { ChatStatus } from "@/agent/state";
import type { SecondReader } from "@/ai/second-reader";
import type { Db, Tx } from "@/db/client";
import {
  conversations,
  messages,
  ndrEvents,
  shipments,
  timelineEvents,
  type Conversation,
  type NdrEvent,
  type Shipment,
} from "@/db/schema";
import type { TmsClient } from "@/tms/client";
import { factsOf } from "./facts";
import { ChatLost, updateChat } from "./lease";

/** How a chat is stored. Everything that writes to a chat goes through the functions in this file. */

export interface ChatDeps {
  db: Db;
  tmsFor: (tenantId: string) => Promise<TmsClient>;
  /** The AI, for messages that the rules cannot read to the end. Without it, the rules work alone. */
  secondReader?: SecondReader;
  backoff?: { baseMs: number; maxMs: number };
  /** The clock, for tests. */
  now?: () => Date;
}

/** Saves the new state of the chat together with the reply that belongs to it. */
export async function saveReply(
  { db, now = () => new Date() }: ChatDeps,
  input: {
    chat: Conversation;
    token: string;
    decision: Decision;
    language: Language;
    understood?: Understood;
    /** Why this happens, when it is not the answer to a message. For the timeline. */
    event?: { kind: string; summary: string };
    /** What else has changed about the chat. */
    also?: Partial<Pick<Conversation, "accepted" | "remindedAt">>;
  },
): Promise<string[]> {
  const { chat, token, decision, language, understood } = input;
  return db.transaction(async (tx) => {
    const { shipment, event } = await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
    const text = write(decision.reply, { language, facts: factsOf(shipment, event), now: now() });
    const isNewStatus = decision.status !== chat.status;
    await updateChat(tx, chat.id, token, {
      state: decision.state,
      status: decision.status,
      language,
      ...input.also,
      ...(isNewStatus ? { resolvedAt: decision.status === "resolved" ? now() : null } : {}),
    });
    if (understood) await explain(tx, understood, decision.rule);
    if (input.event) await addToTimeline(tx, chat, input.event.kind, "agent", input.event.summary);
    if (text) await addMessage(tx, chat, { sender: "agent", text, trace: { rule: decision.rule, language, says: says(decision.reply) } });
    const summary = isNewStatus && STATUS_ON_TIMELINE[decision.status];
    if (summary) await addToTimeline(tx, chat, `chat.${decision.status}`, "agent", summary);
    return text ? [text] : [];
  });
}

const STATUS_ON_TIMELINE: Partial<Record<ChatStatus, string>> = {
  resolved: "Solved",
  needs_human: "A person needs to take over",
  closed: "Ended politely",
  opted_out: "Customer opted out: no more messages",
};

function says(reply: Part[]): string[] {
  return reply.map((part) => (part.say === "question" ? `ask: ${part.question.ask}` : part.say));
}

/**
 * Every transaction that changes a chat locks its parcel first, always in this order. Two workers
 * can then wait for each other, but never block each other for good.
 */
export async function lockParcel(tx: Tx, shipmentId: string, ndrEventId: string) {
  const [shipment] = await tx.select().from(shipments).where(eq(shipments.id, shipmentId)).for("update");
  const event = await tx.query.ndrEvents.findFirst({ where: eq(ndrEvents.id, ndrEventId) });
  return known(shipment, event);
}

export async function loadParcel(db: Db, chat: Conversation) {
  const shipment = await db.query.shipments.findFirst({ where: eq(shipments.id, chat.shipmentId) });
  const event = await db.query.ndrEvents.findFirst({ where: eq(ndrEvents.id, chat.ndrEventId) });
  return known(shipment, event);
}

function known(shipment: Shipment | undefined, event: NdrEvent | undefined): { shipment: Shipment; event: NdrEvent } {
  if (!shipment || !event) throw new Error("The parcel of this chat is gone");
  return { shipment, event };
}

export async function reload(db: Db, chat: Conversation): Promise<Conversation> {
  const current = await db.query.conversations.findFirst({ where: eq(conversations.id, chat.id) });
  if (!current || current.status === "superseded") throw new ChatLost(`Chat ${chat.id} was taken over`);
  return current;
}

export async function addMessage(
  tx: Tx,
  chat: Conversation,
  message: { sender: "customer" | "agent" | "ops"; text: string; trace?: Record<string, unknown> },
): Promise<number> {
  const [saved] = await tx
    .insert(messages)
    .values({ tenantId: chat.tenantId, conversationId: chat.id, ...message })
    .returning({ id: messages.id });
  if (!saved) throw new Error("The message was not saved");
  const summary = { customer: "Customer wrote", agent: "Agent wrote", ops: "Ops wrote" }[message.sender];
  await addToTimeline(tx, chat, `chat.${message.sender}`, message.sender, summary, { message_id: saved.id });
  return saved.id;
}

/** The timeline says that something was written, not what. The text stays in one table. */
export async function addToTimeline(
  tx: Tx,
  chat: Conversation,
  kind: string,
  actor: string,
  summary: string,
  data: Record<string, unknown> = {},
): Promise<void> {
  await tx.insert(timelineEvents).values({
    tenantId: chat.tenantId,
    shipmentId: chat.shipmentId,
    kind,
    actor,
    summary,
    data: { conversation_id: chat.id, ...data },
  });
}

/** What the agent read in one customer message. */
export interface Understood {
  messageId: number;
  reading: Reading;
  readBy: "rules" | "ai";
}

/** Keeps what the agent understood next to the customer's message, so ops can see why it acted. */
export async function explain(tx: Tx, { messageId, reading, readBy }: Understood, rule: string): Promise<void> {
  await tx.update(messages).set({ trace: { reading, readBy, rule } }).where(eq(messages.id, messageId));
}
