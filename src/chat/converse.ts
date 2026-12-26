import { and, eq, ne, sql } from "drizzle-orm";
import { combine, needsSecondReader } from "@/agent/combine";
import { decide, openChat, suggestedAnswer, type Decision } from "@/agent/decide";
import { openingLanguage, type Language } from "@/agent/language";
import { languageFor } from "@/agent/policy";
import { read } from "@/agent/read";
import { askedPart, type AgentState, type ChatStatus, type Facts } from "@/agent/state";
import type { Tx } from "@/db/client";
import { conversations, messages, ndrEvents, shipments, type Accepted, type Conversation } from "@/db/schema";
import { storeNdrs } from "@/ingest/store-ndrs";
import { parcelColumns } from "@/writes/intent";
import { report, saveChanges } from "./changes";
import { factsOf } from "./facts";
import { ChatLost, updateChat, withChat } from "./lease";
import { endOptedOutChats, hasSaidStop } from "./opt-out";
import { checkPincode } from "./pincodes";
import { addMessage, addReply, explain, loadParcel, lockParcel, reload, saveReply, translated, type ChatDeps, type Understood } from "./store";

/**
 * The conversation service: it connects the brain (src/agent, pure functions) with the database and
 * the TMS. One customer message goes through these steps:
 *
 *   save the message -> read it -> decide -> save the agreed changes -> send them -> report
 *
 * Every arrow is a point where the server may die. What is saved before it is enough to continue
 * after it, so a "yes" is never lost and never booked twice.
 */

export interface Started {
  conversationId: string;
  shipmentId: string;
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
  input: {
    shipmentId: string;
    ndrEventId: string;
    channel: Conversation["channel"];
    /** For the background job: do nothing if this failure has its chat already, or a person is talking to the customer. */
    onlyIfNew?: boolean;
  },
): Promise<Started | null> {
  return db.transaction(async (tx) => {
    const { shipment, event } = await lockParcel(tx, input.shipmentId, input.ndrEventId);
    if (input.onlyIfNew) {
      const live = await tx.query.conversations.findFirst({
        where: and(eq(conversations.shipmentId, shipment.id), ne(conversations.status, "superseded")),
      });
      if (live && (live.ndrEventId === event.id || live.handledBy)) return null;
    }
    // STOP outlives the chat it was said in.
    const isSilent = await hasSaidStop(tx, shipment, input.channel);
    await tx
      .update(conversations)
      .set({ status: "superseded", handledBy: null, updatedAt: sql`now()` })
      .where(and(eq(conversations.shipmentId, shipment.id), ne(conversations.status, "superseded")));

    const facts = await factsOf(tx, input, shipment, event);
    const language = languageFor(openingLanguage(shipment.preferredLanguage, shipment.pincode), facts.policy);
    const opening = openChat(facts, now(), { languageIsGuessed: !shipment.preferredLanguage });
    const status = isSilent ? "opted_out" : opening.status;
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
    const started = { conversationId: chat.id, shipmentId: shipment.id };
    if (isSilent) return { ...started, messages: [] };
    return { ...started, messages: await addReply(tx, chat, opening, { language, facts, now: now() }) };
  });
}

/**
 * Takes one customer message and returns what the agent answers, after everything it had to do in
 * the TMS is done. Null when there is no such chat.
 */
export async function receiveMessage(
  deps: ChatDeps,
  input: { conversationId: string; text: string; /** From the customer's phone, see `messages.clientId`. */ clientId?: string },
  { deadline }: { deadline: number },
): Promise<{ messages: string[] } | null> {
  const { db } = deps;
  const answers = await withChat(db, input.conversationId, deadline, async (chat, token) => {
    // Save it before anything else can fail.
    const messageId = await db.transaction(async (tx) => {
      await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
      return saveOnce(tx, chat, input);
    });
    if (!messageId || SILENT.includes(chat.status)) return [];

    const said: string[] = [];
    try {
      if (chat.handledBy) return await listen(deps, { chat, token, message: { id: messageId, text: input.text }, deadline });
      // An earlier "yes" is not reported yet: the server died, or the TMS was too slow. Finish that
      // first. Only STOP does not wait.
      if (chat.accepted && !asksToStop(input.text)) {
        said.push(...(await report(deps, chat, token, deadline)).said);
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

/**
 * Null when we have this message already. A "yes" that is sent twice, because our answer got lost on the way,
 * must not agree to the next question too. But if the server died before it was read, now is the time to read it.
 */
async function saveOnce(tx: Tx, chat: Conversation, { text, clientId }: { text: string; clientId?: string }): Promise<number | null> {
  const known =
    clientId &&
    (await tx.query.messages.findFirst({ where: and(eq(messages.conversationId, chat.id), eq(messages.clientId, clientId)) }));
  if (!known) return addMessage(tx, chat, { sender: "customer", text, clientId });
  return known.trace ? null : known.id;
}

// --- The steps ------------------------------------------------------------------------------------

interface Turn {
  chat: Conversation;
  token: string;
  message: { id: number; text: string };
  deadline: number;
}

/** Read, decide, act, reply. `isAnswer` is false when the customer wrote it before they could see our last question. */
async function answer(deps: ChatDeps, turn: Turn & { message: { isAnswer: boolean } }): Promise<string[]> {
  const { chat, message } = turn;
  const state = message.isAnswer ? chat.state : { ...chat.state, question: null };
  const thought = await understand(deps, turn, state);
  // A second "yes" or "hello?" that crossed our report. The report has answered it.
  if (!message.isAnswer && ["small talk", "not understood"].includes(thought.decision.rule)) return [];
  return act(deps, turn, thought);
}

/**
 * A person has this chat, so the agent says nothing. But it still reads along: the person sees in English what
 * the customer wants, gets an answer suggested, and finds the forms filled in. And STOP works as always.
 */
async function listen(deps: ChatDeps, turn: Turn): Promise<string[]> {
  const { chat, token } = turn;
  const thought = await understand(deps, turn, { ...chat.state, question: null });
  const { decision, language, understood, facts, now } = thought;
  if (decision.status === "opted_out") return act(deps, turn, thought);

  const suggestion = suggestedAnswer(decision);
  await deps.db.transaction(async (tx) => {
    await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
    await updateChat(tx, chat.id, token, { language, state: { ...decision.state, question: null } });
    await explain(tx, understood, "a person has this chat", suggestion ? translated(suggestion, { language, facts, now }) : undefined);
  });
  return [];
}

interface Thought {
  decision: Decision;
  language: Language;
  understood: Understood;
  facts: Facts;
  now: Date;
}

/** From the raw text to a decision. Nothing is changed yet. */
async function understand(deps: ChatDeps, { chat, message, deadline }: Turn, state: AgentState): Promise<Thought> {
  const { db, now: clock = () => new Date() } = deps;
  const { shipment, event } = await loadParcel(db, chat);
  const facts = await factsOf(db, chat, shipment, event);

  const rules = read(message.text, {
    asked: askedPart(state.question),
    names: [facts.brand, ...shipment.items.map((item) => item.name), ...facts.customerName.split(/\s+/)],
  });
  const second =
    deps.secondReader && needsSecondReader(rules, message.text)
      ? await deps.secondReader({
          ...message,
          tenantId: chat.tenantId,
          conversationId: chat.id,
          question: state.question,
          parcel: [facts.customerName, facts.address.line1, facts.address.landmark ?? "", facts.address.city],
        })
      : null;
  const reading = combine(rules, second, state.question);

  const typed = reading.address?.pincode;
  const pincode =
    typed && /^\d{6}$/.test(typed)
      ? await checkPincode({ db, tms: await deps.tmsFor(chat.tenantId) }, typed, deadline)
      : "unknown";

  const now = clock();
  return {
    decision: decide({ state, status: chat.status, reading, facts, now, pincode }),
    language: languageFor(reading.language ?? chat.language, facts.policy),
    understood: { messageId: message.id, reading, readBy: reading === rules ? "rules" : "ai" },
    facts,
    now,
  };
}

/** Makes the changes, if there are any, and replies. */
async function act(deps: ChatDeps, { chat, token, deadline }: Turn, { decision, language, understood }: Thought): Promise<string[]> {
  if (decision.changes.length === 0) return saveReply(deps, { chat, token, decision, language, understood });

  const isSaved = await saveChanges(deps, { chat, token, decision, language, understood, deadline });
  if (isSaved && decision.status === "opted_out") await endOptedOutChats(deps.db);
  const current = await reload(deps.db, chat);
  if (isSaved) return (await report(deps, current, token, deadline)).said;
  return saveReply(deps, { chat: current, token, decision: earlierChangeStuck(current), language, understood });
}

function asksToStop(text: string): boolean {
  return read(text, { asked: null, names: [] }).says.includes("opt_out");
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
