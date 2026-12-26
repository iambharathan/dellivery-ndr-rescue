import { eq } from "drizzle-orm";
import { aloud } from "@/agent/aloud";
import type { Decision } from "@/agent/decide";
import type { Language } from "@/agent/language";
import { write, type Part, type Voice } from "@/agent/messages";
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
  type Trace,
  type Translated,
} from "@/db/schema";
import type { TmsClient } from "@/tms/client";
import { factsOf } from "./facts";
import { ChatLost, updateChat } from "./lease";

/** How a chat is stored. Everything that writes to a chat goes through the functions in this file. */

export const isOnThePhone = ({ callState }: Conversation): boolean => callState === "ringing" || callState === "answered";

export interface ChatDeps {
  db: Db;
  tmsFor: (tenantId: string) => Promise<TmsClient>;
  /** The AI, for messages that the rules cannot read to the end. Without it, the rules work alone. */
  secondReader?: SecondReader;
  backoff?: { baseMs: number; maxMs: number };
  /** The clock, for tests. */
  now?: () => Date;
  /** How long a person at the desk waits for the TMS, for tests. */
  patienceMs?: number;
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
    event?: { kind: string; summary: string; actor?: string };
    /** What else has changed about the chat. */
    also?: Partial<Pick<Conversation, "accepted" | "remindedAt" | "handledBy" | "handledAt" | "callState" | "callAt">>;
  },
): Promise<string[]> {
  const { chat, token, decision, language, understood } = input;
  return db.transaction(async (tx) => {
    const { shipment, event } = await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
    const isNewStatus = decision.status !== chat.status;
    const current = await updateChat(tx, chat.id, token, {
      state: decision.state,
      status: decision.status,
      language,
      ...input.also,
      ...(isNewStatus ? { resolvedAt: decision.status === "resolved" ? now() : null } : {}),
    });
    if (understood) await explain(tx, understood, decision.rule);
    if (input.event) await addToTimeline(tx, chat, input.event.kind, input.event.actor ?? "agent", input.event.summary);
    const facts = await factsOf(tx, chat, shipment, event);
    const said = await addReply(tx, current, decision, { language, facts, now: now() });
    const summary = isNewStatus && STATUS_ON_TIMELINE[decision.status];
    if (summary) await addToTimeline(tx, chat, `chat.${decision.status}`, "agent", summary);
    return said;
  });
}

const STATUS_ON_TIMELINE: Partial<Record<ChatStatus, string>> = {
  resolved: "Solved",
  needs_human: "A person needs to take over",
  closed: "Ended politely",
  opted_out: "Customer opted out: no more messages",
};

/** What the agent says to the customer. Returns the messages: one, or none when there is nothing to say. */
export async function addReply(tx: Tx, chat: Conversation, decision: Decision, voice: Voice): Promise<string[]> {
  const { rule, reply } = decision;
  const { text, english } = translated(reply, voice);
  if (!text) return [];
  // On the phone they hear it, and find it in the chat afterwards.
  const spoken = chat.callState === "answered" ? aloud(decision, voice) : undefined;
  await addMessage(tx, chat, { sender: "agent", text, trace: { rule, says: says(reply), english, spoken } });
  return [text];
}

/** A reply in the customer's language, and in English for the ops team. */
export function translated(reply: Part[], voice: Voice): Translated {
  const text = write(reply, voice);
  return voice.language === "en" ? { text } : { text, english: write(reply, { ...voice, language: "en" }) };
}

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
  message: { sender: "customer" | "agent" | "ops"; text: string; trace?: Trace; clientId?: string },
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
export async function explain(
  tx: Tx,
  { messageId, reading, readBy }: Understood,
  rule: string,
  /** What a person could answer. */
  suggestion?: Translated,
): Promise<void> {
  await tx.update(messages).set({ trace: { reading, readBy, rule, suggestion } }).where(eq(messages.id, messageId));
}
