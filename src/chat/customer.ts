import { and, count, desc, eq, gte, ne, sql } from "drizzle-orm";
import { answersFor, type AnswerRow } from "@/agent/answers";
import type { Language } from "@/agent/language";
import type { Db } from "@/db/client";
import { conversations, messages, type Conversation } from "@/db/schema";
import { sameSecret, sign } from "@/lib/crypto";
import { receiveMessage } from "./converse";
import { pulse } from "./pulse";
import type { ChatDeps } from "./store";

/**
 * The customer's side: the page behind the link in our first message.
 *
 * There is no login, because no customer would make one to get a parcel. Whoever has the link is the customer, the
 * way it is with whoever holds the phone on WhatsApp. So this page shows the chat and nothing else.
 */

const PURPOSE = "customer-link";

/** The parcel and our signature. Nobody can turn the link of one parcel into the link of another. */
export function customerToken(shipmentId: string, secret: string): string {
  return `${shipmentId}.${sign(shipmentId, PURPOSE, secret)}`;
}

/** The parcel that a link is for, or null if we have not made the link. */
export function parcelOf(token: string, secret: string): string | null {
  const [shipmentId = "", signature = ""] = token.split(".");
  return sameSecret(signature, sign(shipmentId, PURPOSE, secret)) ? shipmentId : null;
}

export interface ChatLine {
  id: number;
  from: "customer" | "agent" | "team";
  text: string;
  at: string;
  /** The id that the customer's phone gave this message. */
  clientId: string | null;
}

export interface CustomerChat {
  pulse: string;
  language: Language;
  lines: ChatLine[];
  /** Answers to tap, when the agent has just asked something. */
  answers: AnswerRow[];
  /** The agent is working on its answer. */
  isTyping: boolean;
  /** They said STOP. We never write again. */
  hasStopped: boolean;
}

const WRITERS = { customer: "customer", agent: "agent", ops: "team" } as const;

/** The whole talk about one parcel, also when it failed twice and there were two chats. Null when there is none. */
export async function loadCustomerChat(db: Db, shipmentId: string, now = new Date()): Promise<CustomerChat | null> {
  // The pulse first. Whatever changes while we read the rest makes the phone ask again.
  const seen = await pulse(db, shipmentId);
  const chat = await liveChatOf(db, shipmentId);
  if (!chat) return null;
  const rows = await db
    .select({ id: messages.id, sender: messages.sender, text: messages.text, at: messages.at, clientId: messages.clientId })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(eq(conversations.shipmentId, shipmentId))
    .orderBy(desc(messages.id))
    .limit(200);
  const lines = rows.reverse().map(({ sender, at, ...line }): ChatLine => ({ ...line, from: WRITERS[sender], at: at.toISOString() }));

  const hasStopped = chat.status === "opted_out";
  const isTheirTurn = lines.at(-1)?.from !== "customer";
  const isAgent = !chat.handledBy && !hasStopped;
  return {
    pulse: seen,
    language: chat.language,
    lines,
    answers: isAgent && isTheirTurn ? answersFor(chat.state.question, chat.language, now) : [],
    isTyping: isAgent && !isTheirTurn && chat.leaseUntil !== null && chat.leaseUntil > now,
    hasStopped,
  };
}

/** Test runs over the API have no page. Otherwise somebody could join in while a test is running. */
function liveChatOf(db: Db, shipmentId: string): Promise<Conversation | undefined> {
  return db.query.conversations.findFirst({
    where: and(eq(conversations.shipmentId, shipmentId), ne(conversations.status, "superseded"), ne(conversations.channel, "eval")),
  });
}

/** More than anybody types, and few enough that nobody can keep the agent busy for fun. */
export const MAX_MESSAGES = 30;
export const PER_MINUTES = 10;

/** One message from the page. The answer is in the chat when this returns, or comes later when the TMS is slow. */
export async function sayAsCustomer(
  deps: ChatDeps,
  shipmentId: string,
  message: { text: string; clientId: string },
  { deadline }: { deadline: number },
): Promise<"received" | "no_chat" | "too_many"> {
  const chat = await liveChatOf(deps.db, shipmentId);
  if (!chat) return "no_chat";
  const [recent] = await deps.db
    .select({ count: count() })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(
      and(
        eq(conversations.shipmentId, shipmentId),
        eq(messages.sender, "customer"),
        gte(messages.at, sql`now() - ${PER_MINUTES} * interval '1 minute'`),
      ),
    );
  if (recent && recent.count >= MAX_MESSAGES) return "too_many";
  const received = await receiveMessage(deps, { conversationId: chat.id, ...message }, { deadline });
  return received ? "received" : "no_chat";
}
