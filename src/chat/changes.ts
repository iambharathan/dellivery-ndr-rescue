import { and, asc, isNotNull, ne } from "drizzle-orm";
import { afterDeskWrites, afterWrites, withoutQuestion, type Decision, type WriteOutcome } from "@/agent/decide";
import type { Language } from "@/agent/language";
import { conversations, type Accepted, type Conversation, type TmsWrite } from "@/db/schema";
import { log } from "@/lib/log";
import { requestWrite } from "@/writes/request";
import { settle } from "@/writes/settle";
import { factsOf } from "./facts";
import { ChatBusy, ChatLost, updateChat, withChat } from "./lease";
import { rememberStop } from "./opt-out";
import { explain, loadParcel, lockParcel, saveReply, type ChatDeps, type Understood } from "./store";

/**
 * From an agreed change to the TMS, and back to the customer: save it, send it, find out what really
 * happened, and say exactly that.
 *
 * The customer's "yes" and the buttons of the ops team both go this way. So whoever books, it is booked once.
 */

/**
 * Saves the changes together with the message or the click that caused them: all or nothing.
 * Returns false when an earlier change is stuck and nothing could be saved.
 */
export async function saveChanges(
  deps: ChatDeps,
  input: {
    chat: Conversation;
    token: string;
    decision: Decision;
    language: Language;
    /** The customer's message that caused them. */
    understood?: Understood;
    /** Set when a person has made them. */
    desk?: { username: string };
    deadline: number;
  },
): Promise<boolean> {
  const { chat, token, decision, language, understood, desk, deadline } = input;
  for (;;) {
    try {
      await deps.db.transaction(async (tx) => {
        const { shipment } = await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
        if (decision.status === "opted_out") await rememberStop(tx, chat, shipment);
        const changes: Accepted["changes"] = [];
        for (const intent of decision.changes) {
          const requestedBy = desk?.username ?? "agent";
          const saved = await requestWrite(tx, { shipmentId: chat.shipmentId, intent, requestedBy });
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
          accepted: { changes, toldToWait: false, ...(desk ? { byDesk: true } : {}) },
          ...(desk ? { handledAt: new Date() } : {}),
        });
        if (understood) await explain(tx, understood, decision.rule);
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

export interface Report {
  /** What the customer was told. */
  said: string[];
  outcomes: WriteOutcome[];
}

/** Sends the agreed changes, finds out what really happened, and tells the customer exactly that. */
export async function report(deps: ChatDeps, chat: Conversation, token: string, deadline: number): Promise<Report> {
  const { accepted } = chat;
  if (!accepted) return { said: [], outcomes: [] };
  const outcomes = await outcomesOf(deps, chat, accepted, deadline);

  const { shipment, event } = await loadParcel(deps.db, chat);
  const facts = await factsOf(deps.db, chat, shipment, event);
  const now = deps.now?.() ?? new Date();
  const decide = accepted.byDesk ? afterDeskWrites : afterWrites;
  const next = decide({ state: chat.state, status: chat.status, facts, now }, outcomes);
  const decision = chat.handledBy ? withoutQuestion(next, chat.status) : next;

  const isWaiting = outcomes.some((outcome) => outcome.status === "waiting") && decision.status !== "opted_out";
  if (isWaiting && accepted.toldToWait) return { said: [], outcomes };
  const said = await saveReply(deps, {
    chat,
    token,
    decision,
    language: chat.language,
    also: { accepted: isWaiting ? { ...accepted, toldToWait: true } : null },
  });
  return { said, outcomes };
}

async function outcomesOf(deps: ChatDeps, chat: Conversation, accepted: Accepted, deadline: number): Promise<WriteOutcome[]> {
  const tms = await deps.tmsFor(chat.tenantId);
  const outcomes: WriteOutcome[] = [];
  for (const { intent: change, writeId, refused } of accepted.changes) {
    if (!writeId) {
      outcomes.push({ change, status: refused ? "rejected" : "confirmed", code: refused });
      continue;
    }
    // Changes to one parcel go out in order. Behind one that is stuck, the next can only wait.
    const isStuck = outcomes.some((outcome) => outcome.status === "waiting");
    const patience = { deadline: isStuck ? Date.now() : deadline };
    const { status, errorCode } = await settle({ ...deps, tms }, { id: writeId, shipmentId: chat.shipmentId }, patience);
    outcomes.push({ change, status: status === "pending" || status === "unknown" ? "waiting" : status, code: errorCode });
  }
  return outcomes;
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
      const said = await withChat(deps.db, id, Date.now(), async (chat, token) =>
        chat.accepted ? (await report(deps, chat, token, Date.now())).said : [],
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
