import { and, asc, count, desc, eq, gte, lt, or, sql } from "drizzle-orm";
import { menuFor, SPOKEN, type Menu, type Speech } from "@/agent/aloud";
import { pickUp } from "@/agent/decide";
import type { Db } from "@/db/client";
import { conversations, messages, timelineEvents, type Conversation, type Message } from "@/db/schema";
import { TmsNoAnswer } from "@/tms/errors";
import { atDesk, no, type DeskResult } from "./desk";
import { factsOf } from "./facts";
import { endWaiting, isDaytime, lookAgain } from "./follow-up";
import { updateChat, withChat } from "./lease";
import { addToTimeline, isOnThePhone, loadParcel, lockParcel, saveReply, type ChatDeps } from "./store";

/**
 * The agent calls a customer who does not answer in the chat.
 *
 * A call is a second way to use the same chat. What the agent says is a message of the chat, read aloud, and a key
 * that the customer presses sends the words of a button. So the rules, the TMS writes and STOP work as always, and
 * nothing in this file can book anything.
 *
 * It rings on the customer's page, like a WhatsApp call. With a phone company (Exotel or Twilio, for example), their
 * webhooks would take the place of that page. They need what to say and which keys there are, and both come from here.
 */

const RINGS_FOR_SECONDS = 45;
/** Nobody talks to a machine for longer. Whoever closed the page has not hung up. */
const ENDS_AFTER_MINUTES = 10;
/** Test deliveries can be called again and again, but not without end. */
const TEST_CALLS = { atMost: 5, minutes: 10 };

const isRinging = ({ callState, callAt }: Conversation, now: Date): boolean =>
  callState === "ringing" && callAt !== null && now.getTime() - callAt.getTime() < RINGS_FOR_SECONDS * 1000;

// --- Who may be called ------------------------------------------------------------------------------

const hasOpenQuestion = ({ handledBy, accepted, state }: Conversation): boolean => !handledBy && !accepted && state.question !== null;

/** The agent has asked something, and the customer does not answer. */
export const isSilent = (chat: Conversation, lastSender: Message["sender"] | null): boolean =>
  hasOpenQuestion(chat) && lastSender !== "customer";

/** For the person who would like the agent to call. Null when it may. */
export function whyNoCall(chat: Conversation, now: Date): string | null {
  if (isRinging(chat, now)) return "It rings on the customer's page. Open it with “See it as the customer” to pick up.";
  if (chat.callState === "answered") return "The agent is on the phone with this customer.";
  if (chat.channel === "demo") return null;
  // "We don't spam", says the head of operations.
  if (chat.callState) return "The agent has called once, and does not call again.";
  return isDaytime(now) ? null : "The agent calls between 9 and 21 o'clock only.";
}

/** Lets the customer's phone ring. `by` is who wanted it: somebody of the ops team, or the agent. */
export function startCall(deps: ChatDeps, by: string, chatId: string): Promise<DeskResult> {
  return atDesk(deps, chatId, async ({ chat, token, deadline }) => {
    const now = deps.now?.() ?? new Date();
    const last = await deps.db.query.messages.findFirst({
      where: eq(messages.conversationId, chat.id),
      orderBy: desc(messages.id),
      columns: { sender: true },
    });
    if (!isSilent(chat, last?.sender ?? null)) return no("The agent has nothing to ask right now.");
    const problem = whyNoCall(chat, now);
    if (problem) return no(problem);
    if (chat.channel === "demo" && (await callsOf(deps.db, chat)) >= TEST_CALLS.atMost) return no("That was a lot of calls. Please wait a few minutes.");
    try {
      const parcel = await lookAgain(deps, chat, deadline);
      if ("ending" in parcel) {
        await endWaiting(deps, { chat, token }, parcel.ending);
        return no(`No call needed: ${parcel.ending.summary}.`);
      }
    } catch (error) {
      if (!(error instanceof TmsNoAnswer)) throw error;
      return no("The TMS does not answer, so we cannot see if this parcel still needs a call. Please try again.");
    }
    await deps.db.transaction(async (tx) => {
      await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
      await updateChat(tx, chat.id, token, { callState: "ringing", callAt: now });
      await addToTimeline(tx, chat, "phone.ringing", by, "The agent calls the customer");
    });
    return { ok: true };
  });
}

async function callsOf(db: Db, chat: Conversation): Promise<number> {
  const [recent] = await db
    .select({ count: count() })
    .from(timelineEvents)
    .where(
      and(
        eq(timelineEvents.shipmentId, chat.shipmentId),
        eq(timelineEvents.kind, "phone.ringing"),
        gte(timelineEvents.at, sql`now() - ${TEST_CALLS.minutes} * interval '1 minute'`),
      ),
    );
  return recent!.count;
}

// --- What the customer does -------------------------------------------------------------------------

/** They pick up, and the agent says who it is and asks its question. With two open pages, only the first gets the call. */
export async function answerCall(deps: ChatDeps, chatId: string, { deadline }: { deadline: number }): Promise<void> {
  await withChat(deps.db, chatId, deadline, async (chat, token) => {
    const now = deps.now?.() ?? new Date();
    if (!isRinging(chat, now)) return;
    // They have written while it was ringing, and that has settled it.
    if (!hasOpenQuestion(chat)) return hangUp(deps, chat, "ended");
    const { shipment, event } = await loadParcel(deps.db, chat);
    const facts = await factsOf(deps.db, chat, shipment, event);
    await saveReply(deps, {
      chat,
      token,
      decision: pickUp({ state: chat.state, status: chat.status, facts, now }),
      language: chat.language,
      event: { kind: "phone.answered", summary: "The customer picked up" },
      also: { callState: "answered", callAt: now },
    });
  });
}

const ENDINGS = {
  declined: { from: ["ringing"], summary: "The customer declined the call" },
  missed: { from: ["ringing"], summary: "The customer did not pick up" },
  ended: { from: ["ringing", "answered"], summary: "The call is over" },
} as const;

/**
 * Whoever hangs up does not wait for the agent, so this does not either: the agent may just be busy with the last
 * key. Its answer is then only in the chat. A call that is over already does not end twice.
 */
export async function hangUp({ db, now = () => new Date() }: ChatDeps, chat: Conversation, how: keyof typeof ENDINGS): Promise<void> {
  const { from, summary } = ENDINGS[how];
  await db.transaction(async (tx) => {
    await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
    const [ended] = await tx
      .update(conversations)
      .set({ callState: how, callAt: now(), updatedAt: sql`now()` })
      .where(and(eq(conversations.id, chat.id), or(...from.map((state) => eq(conversations.callState, state)))))
      .returning();
    if (ended) await addToTimeline(tx, ended, `phone.${how}`, "agent", summary);
  });
}

/** For the background job: calls that nobody has picked up, or whose page was closed. */
export async function endOldCalls(deps: ChatDeps): Promise<number> {
  const now = (deps.now?.() ?? new Date()).getTime();
  const since = (seconds: number) => lt(conversations.callAt, new Date(now - seconds * 1000));
  const old = await deps.db
    .select()
    .from(conversations)
    .where(
      or(
        and(eq(conversations.callState, "ringing"), since(RINGS_FOR_SECONDS)),
        and(eq(conversations.callState, "answered"), since(ENDS_AFTER_MINUTES * 60)),
      ),
    )
    .orderBy(asc(conversations.callAt))
    .limit(50);
  for (const chat of old) await hangUp(deps, chat, chat.callState === "ringing" ? "missed" : "ended");
  return old.length;
}

// --- What the customer hears ------------------------------------------------------------------------

export interface PhoneCall {
  isRinging: boolean;
  /** The language of the voice. */
  speaks: (typeof SPOKEN)[keyof typeof SPOKEN];
  /** What the agent has said last. */
  said: (Speech & { id: number }) | null;
  /** The keys that answer it. Null after a goodbye. */
  menu: Menu | null;
}

export function phoneCall(chat: Conversation, sent: Pick<Message, "id" | "trace">[], now: Date): PhoneCall | null {
  if (!isOnThePhone(chat)) return null;
  // After STOP we only confirm it and say goodbye. If they said it in another chat, not even that.
  if (chat.status === "opted_out" && (chat.callState === "ringing" || chat.state.question)) return null;
  const speaks = SPOKEN[chat.language];
  if (chat.callState === "ringing") return isRinging(chat, now) ? { isRinging: true, speaks, said: null, menu: null } : null;
  const last = sent.findLast(({ trace }) => trace?.spoken);
  return {
    isRinging: false,
    speaks,
    said: last?.trace?.spoken ? { id: last.id, ...last.trace.spoken } : null,
    menu: menuFor(chat.state.question, chat.language, now),
  };
}
