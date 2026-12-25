import { and, asc, eq, isNotNull, ne, sql } from "drizzle-orm";
import { afterWrites, decide, openChat, type Decision, type WriteOutcome } from "@/agent/decide";
import { openingLanguage, type Language } from "@/agent/language";
import { write, type Part } from "@/agent/messages";
import { read } from "@/agent/read";
import type { Reading } from "@/agent/reading";
import { askedPart, type ChatStatus } from "@/agent/state";
import type { Db, Tx } from "@/db/client";
import {
  conversations,
  messages,
  ndrEvents,
  shipments,
  timelineEvents,
  type Accepted,
  type Conversation,
  type NdrEvent,
  type Shipment,
  type TmsWrite,
} from "@/db/schema";
import { storeNdrs } from "@/ingest/store-ndrs";
import { log } from "@/lib/log";
import type { TmsClient } from "@/tms/client";
import { parcelColumns } from "@/writes/intent";
import { requestWrite } from "@/writes/request";
import { settle } from "@/writes/settle";
import { factsOf } from "./facts";
import { ChatBusy, ChatLost, updateChat, withChat } from "./lease";
import { checkPincode } from "./pincodes";

/**
 * The conversation service: it connects the brain (src/agent, pure functions) with the database and
 * the TMS. One customer message goes through these steps:
 *
 *   save the message -> read it -> decide -> save the agreed changes -> send them -> report
 *
 * Every arrow is a point where the server may die. What is saved before it is enough to continue
 * after it, so a "yes" is never lost and never booked twice.
 */

export interface ChatDeps {
  db: Db;
  tmsFor: (tenantId: string) => Promise<TmsClient>;
  backoff?: { baseMs: number; maxMs: number };
  /** The clock, for tests. */
  now?: () => Date;
}

export interface Started {
  conversationId: string;
  messages: string[];
}

const SILENT: ChatStatus[] = ["opted_out", "superseded"];

/** Starts a chat about a failed delivery that the TMS knows. Null when it does not know the AWB. */
export async function startConversation(
  deps: ChatDeps,
  input: { tenantId: string; awb: string; channel: Conversation["channel"] },
  { deadline }: { deadline: number },
): Promise<Started | null> {
  const { db } = deps;
  const tms = await deps.tmsFor(input.tenantId);
  const ndr = await tms.findNdr(input.awb, { deadline });
  if (!ndr) return null;

  await storeNdrs(db, input.tenantId, [ndr], "lookup");
  const shipment = await db.query.shipments.findFirst({
    where: and(eq(shipments.tenantId, input.tenantId), eq(shipments.awb, ndr.awb)),
  });
  const event = await db.query.ndrEvents.findFirst({
    where: and(eq(ndrEvents.tenantId, input.tenantId), eq(ndrEvents.ndrId, ndr.ndr_id)),
  });
  if (!shipment || !event) throw new Error("The failed delivery is missing right after it was saved");

  if (ndr.status === "closed") {
    // Somebody has dealt with it already. The parcel itself says how: booked, going back or opted out.
    const parcel = await tms.getParcel(ndr.awb, { deadline });
    await db.update(shipments).set(parcelColumns(parcel)).where(eq(shipments.id, shipment.id));
  }
  return openConversation(deps, { shipmentId: shipment.id, ndrEventId: event.id, channel: input.channel });
}

/** Writes the first message. An older chat about the same parcel ends here, so only one is live. */
export async function openConversation(
  { db, now = () => new Date() }: ChatDeps,
  input: { shipmentId: string; ndrEventId: string; channel: Conversation["channel"] },
): Promise<Started> {
  return db.transaction(async (tx) => {
    const { shipment, event } = await lockParcel(tx, input.shipmentId, input.ndrEventId);
    await tx
      .update(conversations)
      .set({ status: "superseded", updatedAt: sql`now()` })
      .where(and(eq(conversations.shipmentId, shipment.id), ne(conversations.status, "superseded")));

    const facts = factsOf(shipment, event);
    const language = openingLanguage(shipment.preferredLanguage, shipment.pincode);
    const opening = openChat(facts, now(), { languageIsGuessed: !shipment.preferredLanguage });
    // STOP outlives the chat it was said in.
    const status = shipment.optedOut ? "opted_out" : opening.status;
    const [chat] = await tx
      .insert(conversations)
      .values({
        tenantId: shipment.tenantId,
        shipmentId: shipment.id,
        ndrEventId: event.id,
        channel: input.channel,
        status,
        language,
        state: opening.state,
        resolvedAt: status === "resolved" ? now() : null,
      })
      .returning();
    if (!chat) throw new Error("The conversation was not saved");
    if (shipment.optedOut) return { conversationId: chat.id, messages: [] };

    const text = write(opening.reply, { language, facts, now: now() });
    await addMessage(tx, chat, { sender: "agent", text, trace: { rule: opening.rule, language } });
    return { conversationId: chat.id, messages: [text] };
  });
}

/**
 * Takes one customer message and returns what the agent answers, after everything it had to do in
 * the TMS is done. Null when there is no such chat.
 */
export async function receiveMessage(
  deps: ChatDeps,
  input: { conversationId: string; text: string },
  { deadline }: { deadline: number },
): Promise<{ messages: string[] } | null> {
  const { db } = deps;
  const answers = await withChat(db, input.conversationId, deadline, async (chat, token) => {
    // Save it before anything else can fail.
    const messageId = await db.transaction(async (tx) => {
      await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
      return addMessage(tx, chat, { sender: "customer", text: input.text });
    });
    if (SILENT.includes(chat.status)) return [];

    const said: string[] = [];
    try {
      // An earlier "yes" is not reported yet: the server died, or the TMS was too slow. Finish that
      // first. Only STOP does not wait.
      if (chat.accepted && !asksToStop(input.text)) {
        said.push(...(await report(deps, chat, token, deadline)));
        chat = await reload(db, chat);
        if (chat.accepted) {
          const decision = stillWaiting(chat, chat.accepted);
          if (said.length === 0) said.push(...(await saveReply(deps, { chat, token, decision, language: chat.language })));
          return said;
        }
      }
      const message = { id: messageId, text: input.text, isAnswer: said.length === 0 };
      said.push(...(await answer(deps, { chat, token, message, deadline })));
    } catch (error) {
      // The chat was started again while we were busy. The new one speaks now.
      if (!(error instanceof ChatLost)) throw error;
    }
    return said;
  });
  return answers && { messages: answers };
}

/** For the background sweep: tell customers how a change ended that took longer than their request. */
export async function reportSettled(deps: ChatDeps, { deadline }: { deadline: number }): Promise<number> {
  const waiting = await deps.db
    .select({ id: conversations.id })
    .from(conversations)
    .where(and(isNotNull(conversations.accepted), ne(conversations.status, "superseded")))
    .orderBy(asc(conversations.updatedAt))
    .limit(50);
  let reported = 0;
  for (const { id } of waiting) {
    if (Date.now() >= deadline) break;
    try {
      // Only look, do not send: `settleDue` does the sending.
      const said = await withChat(deps.db, id, Date.now(), (chat, token) =>
        chat.accepted ? report(deps, chat, token, Date.now()) : Promise.resolve([]),
      );
      reported += said?.length ?? 0;
    } catch (error) {
      if (!(error instanceof ChatBusy) && !(error instanceof ChatLost)) {
        log.error("chat.report_failed", { conversation_id: id, error });
      }
    }
  }
  return reported;
}

// --- The steps ------------------------------------------------------------------------------------

/** Read, decide, act, reply. */
async function answer(
  deps: ChatDeps,
  turn: {
    chat: Conversation;
    token: string;
    /** `isAnswer` is false when the customer wrote it before they could see our last question. */
    message: { id: number; text: string; isAnswer: boolean };
    deadline: number;
  },
): Promise<string[]> {
  const { db, now = () => new Date() } = deps;
  const { token, message, deadline } = turn;
  let { chat } = turn;
  const { shipment, event } = await loadParcel(db, chat);
  const facts = factsOf(shipment, event);
  const state = message.isAnswer ? chat.state : { ...chat.state, question: null };

  const reading = read(message.text, {
    asked: askedPart(state.question),
    names: [facts.brand, ...shipment.items.map((item) => item.name), ...facts.customerName.split(/\s+/)],
  });
  const language = reading.language ?? chat.language;
  const understood = { messageId: message.id, reading };

  const typed = reading.address?.pincode;
  const pincode =
    typed && /^\d{6}$/.test(typed)
      ? await checkPincode({ db, tms: await deps.tmsFor(chat.tenantId) }, typed, deadline)
      : "unknown";

  const decision = decide({ state, status: chat.status, reading, facts, now: now(), pincode });
  // A second "yes" or "hello?" that crossed our report. The report has answered it.
  if (!message.isAnswer && ["small talk", "not understood"].includes(decision.rule)) return [];

  if (decision.changes.length === 0) return saveReply(deps, { chat, token, decision, language, understood });

  const isSaved = await saveChanges(deps, { chat, token, decision, language, understood, deadline });
  chat = await reload(db, chat);
  if (isSaved) return report(deps, chat, token, deadline);
  return saveReply(deps, { chat, token, decision: earlierChangeStuck(chat), language, understood });
}

function asksToStop(text: string): boolean {
  return read(text, { asked: null, names: [] }).says.includes("opt_out");
}

/**
 * Saves the customer's "yes" and the changes it causes in one transaction: all or nothing.
 * Returns false when an earlier change is stuck and nothing could be saved.
 */
async function saveChanges(
  deps: ChatDeps,
  input: {
    chat: Conversation;
    token: string;
    decision: Decision;
    language: Language;
    understood: Understood;
    deadline: number;
  },
): Promise<boolean> {
  const { chat, token, decision, language, understood, deadline } = input;
  for (;;) {
    try {
      await deps.db.transaction(async (tx) => {
        await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
        const changes: Accepted["changes"] = [];
        for (const intent of decision.changes) {
          const saved = await requestWrite(tx, { shipmentId: chat.shipmentId, intent, requestedBy: "agent" });
          if (saved.kind === "blocked") throw new EarlierChangeOpen(saved.write);
          changes.push({
            intent,
            writeId: "write" in saved ? saved.write.id : null,
            refused: saved.kind === "refused" ? saved.reason : null,
          });
        }
        await updateChat(tx, chat.id, token, {
          state: decision.state,
          // After STOP the chat is closed at once. We do not wait for the TMS to agree.
          status: decision.status,
          language,
          accepted: { changes, toldToWait: false },
        });
        await explain(tx, understood, decision.rule);
      });
      return true;
    } catch (error) {
      if (!(error instanceof EarlierChangeOpen)) throw error;
      // Finish the earlier change to this parcel first, then try again.
      const tms = await deps.tmsFor(chat.tenantId);
      const { status } = await settle({ ...deps, tms }, error.write, { deadline });
      if (status !== "confirmed" && status !== "rejected") return false;
    }
  }
}

/** Thrown to undo the whole transaction: either all changes of a "yes" are saved, or none. */
class EarlierChangeOpen extends Error {
  constructor(readonly write: TmsWrite) {
    super("An earlier change to this parcel is not settled yet");
  }
}

/** Sends the agreed changes, finds out what really happened, and tells the customer exactly that. */
async function report(deps: ChatDeps, chat: Conversation, token: string, deadline: number): Promise<string[]> {
  const { accepted } = chat;
  if (!accepted) return [];
  const tms = await deps.tmsFor(chat.tenantId);
  const outcomes: WriteOutcome[] = [];
  for (const { intent: change, writeId, refused } of accepted.changes) {
    if (!writeId) {
      outcomes.push({ change, status: refused ? "rejected" : "confirmed", code: refused });
      continue;
    }
    const { status, errorCode } = await settle({ ...deps, tms }, { id: writeId, shipmentId: chat.shipmentId }, { deadline });
    outcomes.push({ change, status: status === "pending" || status === "unknown" ? "waiting" : status, code: errorCode });
  }

  const { shipment, event } = await loadParcel(deps.db, chat);
  const facts = factsOf(shipment, event);
  const now = deps.now?.() ?? new Date();
  const decision = afterWrites({ state: chat.state, status: chat.status, facts, now }, outcomes);
  const isWaiting = outcomes.some((outcome) => outcome.status === "waiting") && decision.status !== "opted_out";
  if (isWaiting && accepted.toldToWait) return [];
  return saveReply(deps, {
    chat,
    token,
    decision,
    language: chat.language,
    accepted: isWaiting ? { ...accepted, toldToWait: true } : null,
  });
}

/** Saves the new state of the chat together with the reply that belongs to it. */
async function saveReply(
  { db, now = () => new Date() }: ChatDeps,
  input: {
    chat: Conversation;
    token: string;
    decision: Decision;
    language: Language;
    accepted?: Accepted | null;
    understood?: Understood;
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
      ...(input.accepted === undefined ? {} : { accepted: input.accepted }),
      ...(isNewStatus ? { resolvedAt: decision.status === "resolved" ? now() : null } : {}),
    });
    if (understood) await explain(tx, understood, decision.rule);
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

/** The TMS has not confirmed the last change. Nothing new until we know. */
function stillWaiting(chat: Conversation, accepted: Accepted): Decision {
  return {
    rule: "waiting for the TMS",
    state: chat.state,
    status: chat.status,
    reply: [{ say: "waiting_for_tms", changes: accepted.changes.map((change) => change.intent) }],
    changes: [],
  };
}

/** An earlier change to this parcel has no clear end, so the new one could not even be saved. */
function earlierChangeStuck(chat: Conversation): Decision {
  return {
    rule: "an earlier change is stuck",
    state: { ...chat.state, question: null },
    status: "needs_human",
    reply: [{ say: "could_not_do_it" }],
    changes: [],
  };
}

// --- Database helpers -----------------------------------------------------------------------------

/**
 * Every transaction that changes a chat locks its parcel first, always in this order. Two workers
 * can then wait for each other, but never block each other for good.
 */
async function lockParcel(tx: Tx, shipmentId: string, ndrEventId: string) {
  const [shipment] = await tx.select().from(shipments).where(eq(shipments.id, shipmentId)).for("update");
  const event = await tx.query.ndrEvents.findFirst({ where: eq(ndrEvents.id, ndrEventId) });
  return known(shipment, event);
}

async function loadParcel(db: Db, chat: Conversation) {
  const shipment = await db.query.shipments.findFirst({ where: eq(shipments.id, chat.shipmentId) });
  const event = await db.query.ndrEvents.findFirst({ where: eq(ndrEvents.id, chat.ndrEventId) });
  return known(shipment, event);
}

function known(shipment: Shipment | undefined, event: NdrEvent | undefined): { shipment: Shipment; event: NdrEvent } {
  if (!shipment || !event) throw new Error("The parcel of this chat is gone");
  return { shipment, event };
}

async function reload(db: Db, chat: Conversation): Promise<Conversation> {
  const current = await db.query.conversations.findFirst({ where: eq(conversations.id, chat.id) });
  if (!current || current.status === "superseded") throw new ChatLost(`Chat ${chat.id} was taken over`);
  return current;
}

async function addMessage(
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
async function addToTimeline(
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
interface Understood {
  messageId: number;
  reading: Reading;
}

/** Keeps what the agent understood next to the customer's message, so ops can see why it acted. */
async function explain(tx: Tx, { messageId, reading }: Understood, rule: string): Promise<void> {
  await tx.update(messages).set({ trace: { reading, rule } }).where(eq(messages.id, messageId));
}
