import { and, desc, eq, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import { remind, type Decision } from "@/agent/decide";
import type { ChatStatus, Facts } from "@/agent/state";
import { conversations, messages, shipments, type Conversation } from "@/db/schema";
import { istHour } from "@/lib/ist";
import { log } from "@/lib/log";
import { TmsNoAnswer, TmsRejected } from "@/tms/errors";
import { parcelColumns } from "@/writes/intent";
import { factsOf } from "./facts";
import { ChatBusy, ChatLost, withChat } from "./lease";
import { hasSaidStop } from "./opt-out";
import { loadParcel, saveReply, type ChatDeps } from "./store";

/**
 * Customers who do not answer. The head of operations: "One reminder. Then it comes to my team. We don't
 * spam." So, with the usual setting of two hours:
 *
 *   silent for two hours       -> the same question again, once
 *   silent for two hours more  -> a person takes over, and the customer hears nothing more from us
 */

/** We remind and call people between 9 and 21 o'clock in India. */
export const isDaytime = (now: Date): boolean => istHour(now) >= 9 && istHour(now) < 21;

export interface FollowedUp {
  reminded: number;
  handedOver: number;
}

/** For the background job. A chat that cannot be done now stays due, and is tried again next minute. */
export async function followUp(
  deps: ChatDeps,
  { waitMinutes, deadline }: { waitMinutes: number; deadline: number },
): Promise<FollowedUp> {
  const now = deps.now?.() ?? new Date();
  const due = await deps.db
    .select({ id: conversations.id, updatedAt: conversations.updatedAt })
    .from(conversations)
    .where(
      and(
        eq(conversations.status, "open"),
        // A person has it: they know best when to write again.
        isNull(conversations.handledBy),
        isNull(conversations.accepted),
        lt(conversations.updatedAt, sql`now() - ${waitMinutes} * interval '1 minute'`),
        // At night we can still call a person.
        or(isNotNull(conversations.remindedAt), sql`${isDaytime(now)}`),
      ),
    )
    // In any order. A parcel that the TMS cannot find must not hold up all the others.
    .orderBy(sql`random()`)
    .limit(50);

  const done: FollowedUp = { reminded: 0, handedOver: 0 };
  for (const { id, updatedAt } of due) {
    if (Date.now() >= deadline) break;
    try {
      const status = await withChat(deps.db, id, Date.now(), async (chat, token) => {
        // Did the customer answer just now? Then there is nothing to remind them of.
        if (chat.status !== "open" || chat.handledBy || chat.updatedAt.getTime() !== updatedAt.getTime()) return null;
        return nextStep(deps, { chat, token, now, deadline });
      });
      if (status === "open") done.reminded++;
      if (status === "needs_human") done.handedOver++;
    } catch (error) {
      if (error instanceof ChatBusy || error instanceof ChatLost || error instanceof TmsNoAnswer) continue;
      log.error("chat.follow_up_failed", { conversation_id: id, error });
    }
  }
  return done;
}

async function nextStep(
  deps: ChatDeps,
  { chat, token, now, deadline }: { chat: Conversation; token: string; now: Date; deadline: number },
): Promise<ChatStatus> {
  const quietly = (status: ChatStatus, kind: string, summary: string) => endWaiting(deps, { chat, token }, { status, kind, summary });

  if (chat.remindedAt) return quietly("needs_human", "chat.no_answer", "Silent again after the reminder");
  const last = await deps.db.query.messages.findFirst({
    where: eq(messages.conversationId, chat.id),
    orderBy: desc(messages.id),
    columns: { sender: true },
  });
  // Our server died before it could answer. Then it is the customer who is waiting, not we.
  if (last?.sender === "customer") return quietly("needs_human", "chat.left_unanswered", "The last message got no answer");

  const parcel = await lookAgain(deps, chat, deadline);
  if ("ending" in parcel) return endWaiting(deps, { chat, token }, parcel.ending);

  await saveReply(deps, {
    chat,
    token,
    decision: remind({ state: chat.state, facts: parcel.facts, now }),
    language: chat.language,
    event: { kind: "chat.reminder", summary: "No answer yet: this is the one reminder" },
    also: { remindedAt: now },
  });
  return "open";
}

/** Why we need no more answer from the customer. */
interface Ending {
  status: ChatStatus;
  kind: string;
  summary: string;
}

/**
 * A look at the parcel before we bother a silent customer once more. The ops team may have settled it by phone in
 * the meantime, and only the TMS knows. Throws `TmsNoAnswer` when the TMS does not tell us.
 */
export async function lookAgain(deps: ChatDeps, chat: Conversation, deadline: number): Promise<{ facts: Facts } | { ending: Ending }> {
  const { db } = deps;
  const end = (status: ChatStatus, kind: string, summary: string) => ({ ending: { status, kind, summary } });
  const { shipment, event } = await loadParcel(db, chat);
  try {
    const tms = await deps.tmsFor(chat.tenantId);
    const parcel = parcelColumns(await tms.getParcel(shipment.awb, { deadline }));
    await db.update(shipments).set(parcel).where(eq(shipments.id, shipment.id));
    Object.assign(shipment, parcel);
  } catch (error) {
    if (!(error instanceof TmsRejected)) throw error;
    return end("needs_human", "chat.parcel_unknown", "The TMS does not know this parcel any more");
  }
  if (await hasSaidStop(db, shipment, chat.channel)) return end("opted_out", "chat.stopped_elsewhere", "The customer has opted out elsewhere");
  const facts = await factsOf(db, chat, shipment, event);
  if (facts.booked || facts.isReturning) return end("resolved", "chat.settled_elsewhere", "Somebody has already settled it in the TMS");
  return { facts };
}

/** Ends the waiting without a message. An open question stays open: a late "yes" still counts. */
export async function endWaiting(
  deps: ChatDeps,
  { chat, token }: { chat: Conversation; token: string },
  { status, kind, summary }: Ending,
): Promise<ChatStatus> {
  const decision: Decision = { rule: summary, state: chat.state, status, reply: [], changes: [] };
  await saveReply(deps, { chat, token, decision, language: chat.language, event: { kind, summary } });
  return status;
}
