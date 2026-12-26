import { and, desc, eq, isNotNull, lt, ne, sql } from "drizzle-orm";
import { cityNamed, cityOfPincode } from "@/agent/cities";
import { carryOn, type Decision, type WriteOutcome } from "@/agent/decide";
import { read } from "@/agent/read";
import { isSmallTalk } from "@/agent/reading";
import { slotProblem } from "@/agent/slots";
import type { Db, Tx } from "@/db/client";
import { conversations, messages, opsUsers, type Conversation, type TmsWrite } from "@/db/schema";
import { TmsNoAnswer, TmsRejected } from "@/tms/errors";
import { writeIntent, type ParcelState, type WriteIntent } from "@/tms/types";
import { isInPlace, savedParcel } from "@/writes/intent";
import { settle } from "@/writes/settle";
import { giveUp, reopen, stuckWrites } from "@/writes/stuck";
import { report, saveChanges } from "./changes";
import { factsOf } from "./facts";
import { ChatBusy, ChatLost, updateChat, withChat } from "./lease";
import { endOptedOutChats } from "./opt-out";
import { checkPincode } from "./pincodes";
import { QUICK_REPLIES } from "./quick-replies";
import { addMessage, addToTimeline, isOnThePhone, loadParcel, lockParcel, reload, saveReply, type ChatDeps } from "./store";
import { testRunSecondsLeft } from "./test-runs";

/**
 * What a person of the ops team can do in a chat.
 *
 * Either the agent writes or a person does, never both. So a person first takes the chat over, and everything
 * here runs while we own the chat (see lease.ts): an answer that the agent has already begun is finished first.
 *
 * Changes in the TMS go through the same steps as a customer's "yes", so a second click books nothing twice.
 */

export interface DeskUser {
  id: string;
  username: string;
}

/** For the person who clicked: it worked, or why it did not. `canInsist`: it is their decision, so ask them again. */
export type DeskResult = { ok: true; note?: string } | { ok: false; problem: string; canInsist?: true };

/** Nobody looks at a spinning button for longer. What the TMS has not confirmed by then, the background job finishes. */
const PATIENCE_MS = 30_000;

export const no = (problem: string): DeskResult => ({ ok: false, problem });

export function takeOver(deps: ChatDeps, user: DeskUser, chatId: string): Promise<DeskResult> {
  return atDesk(deps, chatId, async ({ chat, token }) => {
    if (chat.handledBy === user.id) return { ok: true };
    const before = chat.handledBy && (await nameOf(deps, chat.handledBy));
    await deps.db.transaction(async (tx) => {
      await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
      await updateChat(tx, chat.id, token, {
        handledBy: user.id,
        handledAt: new Date(),
        // The agent's last question is off the table. A "yes" now answers the person, not the agent.
        state: { ...chat.state, question: null },
        // If the agent is just calling the customer, it hangs up.
        ...(isOnThePhone(chat) ? { callState: "ended", callAt: new Date() } : {}),
      });
      const from = before ? `from ${before}` : "from the agent";
      await addToTimeline(tx, chat, "desk.taken_over", user.username, `Took over the chat ${from}`);
    });
    return { ok: true };
  });
}

/** The agent goes on where the person stopped. If nothing is booked yet, it asks the customer its next question. */
export function handBack(deps: ChatDeps, user: DeskUser, chatId: string): Promise<DeskResult> {
  return withMyChat(deps, user, chatId, async ({ chat, token }) => {
    if (chat.state.isWrongPerson) return no("This phone belongs to somebody else, so the agent must not write about the parcel. Please close the chat.");
    await saveReply(deps, {
      chat,
      token,
      decision: await nextOfAgent(deps, chat),
      language: chat.language,
      event: { kind: "desk.handed_back", summary: "Gave the chat back to the agent", actor: user.username },
      also: backToAgent(chat),
    });
    return { ok: true };
  });
}

/** From now on the agent also tells the customer how a change ended that the person had begun. */
const backToAgent = ({ accepted }: Conversation) => ({
  handledBy: null,
  handledAt: null,
  accepted: accepted && { ...accepted, byDesk: false },
});

/** What the agent does when it gets the chat back. The console shows it before anybody clicks. */
export async function nextOfAgent(deps: ChatDeps, chat: Conversation): Promise<Decision> {
  const { shipment, event } = await loadParcel(deps.db, chat);
  const facts = await factsOf(deps.db, chat, shipment, event);
  // The TMS has not confirmed the last change yet. The next word is about that one.
  if (chat.accepted) return { rule: "waiting for the TMS", state: { ...chat.state, question: null }, status: "open", reply: [], changes: [] };
  return carryOn({ state: chat.state, facts, now: deps.now?.() ?? new Date() });
}

/** WhatsApp allows more, but nobody reads it. */
export const MAX_LENGTH = 1_000;

/** A message in the person's own words. */
export function writeAsDesk(
  deps: ChatDeps,
  user: DeskUser,
  chatId: string,
  { text, isSure = false }: { text: string; isSure?: boolean },
): Promise<DeskResult> {
  return withMyChat(deps, user, chatId, async ({ chat, token }) => {
    const message = text.trim();
    if (!message) return no("Please write something first.");
    if (message.length > MAX_LENGTH) return no(`Please keep it under ${MAX_LENGTH} characters.`);
    // The agent cannot promise money. A person can, so we ask them to think twice.
    if (!isSure && soundsLikeMoney(message)) return { ok: false, problem: ABOUT_MONEY, canInsist: true };
    await deps.db.transaction(async (tx) => {
      await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
      await addMessage(tx, chat, { sender: "ops", text: message, trace: { by: user.username, english: await englishOf(tx, chat, message) } });
      await updateChat(tx, chat.id, token, { handledAt: new Date() });
    });
    return { ok: true };
  });
}

/** Our ready-made texts exist in English too. The next person who opens this chat may not know Tamil. */
async function englishOf(tx: Tx, chat: Conversation, text: string): Promise<string | undefined> {
  if (chat.language === "en") return undefined;
  const lastOfCustomer = await tx.query.messages.findFirst({
    where: and(eq(messages.conversationId, chat.id), eq(messages.sender, "customer")),
    orderBy: desc(messages.id),
  });
  const suggestion = lastOfCustomer?.trace?.suggestion;
  if (suggestion?.text === text) return suggestion.english;
  return QUICK_REPLIES.find((reply) => reply.text[chat.language] === text)?.text.en;
}

const ABOUT_MONEY = "This sounds like it is about a discount or a refund. Nobody may promise one. Send it anyway?";

/** The agent knows these words in four languages, because customers ask for them. */
function soundsLikeMoney(text: string): boolean {
  return read(text, { asked: null, names: [] }).says.includes("discount");
}

/** Books a delivery, corrects the address, and so on. The customer gets the confirmation in their own language. */
export function changeAsDesk(deps: ChatDeps, user: DeskUser, chatId: string, wish: WriteIntent): Promise<DeskResult> {
  return withMyChat(deps, user, chatId, async ({ chat, token, deadline }) => {
    const intent = writeIntent.parse(wish);
    const isStop = intent.action === "opt_out";
    if (!isStop && (await stuckWrites(deps.db, chat.shipmentId)).length > 0) return no(STUCK);
    const problem = await whyNotPossible(deps, chat, intent, deadline);
    if (problem) return no(problem);

    // Something the customer has agreed to may still be on its way. Finish that first. Only STOP does not wait.
    let current = chat;
    if (current.accepted && !isStop) {
      await report(deps, current, token, deadline);
      current = await reload(deps.db, current);
      if (current.accepted) return no("The TMS has not confirmed the last change yet. We keep trying. Please wait for it.");
    }
    const decision: Decision = {
      rule: "the ops team decided",
      state: { ...current.state, question: null },
      status: isStop ? "opted_out" : current.status,
      reply: [],
      changes: [intent],
    };
    const { language } = current;
    if (!(await saveChanges(deps, { chat: current, token, decision, language, desk: user, deadline }))) return no(STUCK);
    if (isStop) await endOptedOutChats(deps.db);
    const { outcomes, said } = await report(deps, await reload(deps.db, current), token, deadline);
    return inWords(outcomes[0]!, said);
  });
}

const STUCK = "An earlier change to this parcel has no clear end yet. Please deal with that one first.";

async function whyNotPossible(deps: ChatDeps, chat: Conversation, intent: WriteIntent, deadline: number): Promise<string | null> {
  const { shipment } = await loadParcel(deps.db, chat);
  if (isInPlace(savedParcel(shipment), intent)) return "The TMS already has it like this.";
  switch (intent.action) {
    case "reattempt": {
      const problem = slotProblem(intent, deps.now?.() ?? new Date());
      return problem && { sunday: REFUSED.SUNDAY!, over: "That time is already over.", too_far: REFUSED.BAD_DATE! }[problem];
    }
    case "address": {
      // Whoever corrects the pincode easily forgets the city. The TMS would take "Patna 411021".
      const [typed, real] = [cityNamed(intent.city), cityOfPincode(intent.pincode)];
      if (typed && real && typed !== real) return `Pincode ${intent.pincode} is in ${real}, not in ${typed}. Please correct one of them.`;
      const tms = await deps.tmsFor(chat.tenantId);
      const check = await checkPincode({ db: deps.db, tms }, intent.pincode, deadline);
      return check === "not_served" ? `There is no delivery to pincode ${intent.pincode}. Please ask for another address.` : null;
    }
    default:
      return null;
  }
}

/** What the codes of the TMS mean for the person who clicked. */
const REFUSED: Record<string, string> = {
  SUNDAY: "There are no deliveries on Sundays.",
  BAD_DATE: "Only today and the next three days can be booked.",
  NOT_SERVICEABLE: "There is no delivery to this pincode.",
  BAD_PINCODE: "The TMS does not know this pincode.",
  OPTED_OUT: "The customer has opted out, so the TMS accepts no more changes to this parcel.",
  RETURNING: "The parcel is already on its way back to the seller.",
};

function inWords({ change, status, code }: WriteOutcome, said: string[]): DeskResult {
  switch (status) {
    case "confirmed":
      if (change.action === "opt_out") return { ok: true, note: "Done. Nobody will write to this customer again." };
      return { ok: true, note: `Done. The TMS has confirmed it${said.length > 0 ? ", and the customer knows" : ""}.` };
    case "waiting":
      return { ok: true, note: "Saved, but the TMS has not confirmed it yet. We keep trying, and tell the customer when it is done." };
    case "rejected":
      return no(REFUSED[code ?? ""] ?? `The TMS has refused it (${code}).`);
    case "needs_human":
      return no(NO_CLEAR_ANSWER);
  }
}

const NO_CLEAR_ANSWER = "The TMS gave no clear answer. Please check the parcel there.";

/** Solved in another way, for example on the phone. The note tells colleagues how. */
export function closeChat(deps: ChatDeps, user: DeskUser, chatId: string, note: string): Promise<DeskResult> {
  return withMyChat(deps, user, chatId, async ({ chat, token }) => {
    const reason = note.trim().slice(0, 300);
    if (!reason) return no("Please write a short note, so that your colleagues know what happened.");
    // What the TMS has confirmed stays solved.
    const status = chat.status === "resolved" ? "resolved" : "closed";
    await deps.db.transaction(async (tx) => {
      await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
      await updateChat(tx, chat.id, token, { status, ...backToAgent(chat), state: { ...chat.state, draft: {} } });
      await addToTimeline(tx, chat, "desk.closed", user.username, `Closed the chat: ${reason}`);
    });
    return { ok: true };
  });
}

// --- Changes that the TMS never answered clearly ----------------------------------------------------

/** Tries everything again that is stuck for this parcel, in the old order. */
export function retryStuck(deps: ChatDeps, user: DeskUser, chatId: string): Promise<DeskResult> {
  const work = async (mine: MyChat) => {
    const stuck = await stuckWrites(deps.db, mine.chat.shipmentId);
    return stuck.length > 0 ? again(deps, user, mine, stuck) : no(ALREADY_SETTLED);
  };
  return atDesk(deps, chatId, work, { alsoAfterStop: true });
}

/** Only after a look at the parcel: "no answer" never means "not done". */
export function giveUpStuck(deps: ChatDeps, user: DeskUser, chatId: string): Promise<DeskResult> {
  return atDesk(deps, chatId, async (mine) => {
    const stuck = await stuckWrites(deps.db, mine.chat.shipmentId);
    if (stuck.length === 0) return no(ALREADY_SETTLED);
    if (stuck.some((write) => write.action === "opt_out")) return no("A STOP must reach the TMS. Please try it again.");
    let parcel: ParcelState | null = null;
    try {
      const { shipment } = await loadParcel(deps.db, mine.chat);
      const tms = await deps.tmsFor(mine.chat.tenantId);
      parcel = await tms.getParcel(shipment.awb, mine);
    } catch (error) {
      const isUnknownThere = error instanceof TmsRejected && error.httpStatus === 404;
      if (!isUnknownThere && !(error instanceof TmsNoAnswer) && !(error instanceof TmsRejected)) throw error;
      if (!isUnknownThere) return no("The TMS does not tell us how this parcel stands, so it may have been done after all. Please try again later.");
    }
    const isDone = (write: TmsWrite) => parcel !== null && isInPlace(parcel, writeIntent.parse(write.payload));
    await deps.db.transaction((tx) => giveUp(tx, stuck.filter((write) => !isDone(write)), user.username));
    if (stuck.some(isDone)) return again(deps, user, mine, stuck.filter(isDone));
    return { ok: true, note: "It is not in the TMS, and we will not try it any more. The parcel is free for another change." };
  });
}

const ALREADY_SETTLED = "Somebody has already dealt with this. Please look again.";

async function again(deps: ChatDeps, user: DeskUser, { chat, token, deadline }: MyChat, writes: TmsWrite[]): Promise<DeskResult> {
  const isSilent = chat.status === "opted_out";
  const unreported = chat.accepted?.changes.filter((change) => !writes.some((write) => write.id === change.writeId)) ?? [];
  const changes = writes.map((write) => ({ intent: writeIntent.parse(write.payload), writeId: write.id, refused: null }));
  await deps.db.transaction(async (tx) => {
    await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
    await reopen(tx, writes, user.username);
    // The customer has not heard how it ended. If it works now, they do.
    if (!isSilent) await updateChat(tx, chat.id, token, { accepted: { changes: [...unreported, ...changes], toldToWait: true, byDesk: true } });
  });
  if (isSilent) {
    const tms = await deps.tmsFor(chat.tenantId);
    const results: string[] = [];
    for (const write of writes) results.push((await settle({ ...deps, tms }, write, { deadline })).status);
    if (results.includes("needs_human")) return no(NO_CLEAR_ANSWER);
    const isSettled = results.every((status) => status === "confirmed" || status === "rejected");
    return { ok: true, note: isSettled ? "Done." : "The TMS still does not answer. We keep trying." };
  }
  const { outcomes, said } = await report(deps, await reload(deps.db, chat), token, deadline);
  return inWords(outcomes.find((outcome) => outcome.status !== "confirmed") ?? outcomes[0]!, said);
}

// --- Who may do it ----------------------------------------------------------------------------------

interface MyChat {
  chat: Conversation;
  token: string;
  deadline: number;
}

/** For everything that speaks for the company: only the person who has the chat. */
function withMyChat(deps: ChatDeps, user: DeskUser, chatId: string, work: (mine: MyChat) => Promise<DeskResult>): Promise<DeskResult> {
  return atDesk(deps, chatId, async (mine) => {
    const { handledBy } = mine.chat;
    if (!handledBy) return no("The agent has this chat. Please take it over first.");
    if (handledBy !== user.id) return no(`${await nameOf(deps, handledBy)} has this chat now.`);
    return work(mine);
  });
}

export async function atDesk(
  deps: ChatDeps,
  chatId: string,
  work: (mine: MyChat) => Promise<DeskResult>,
  { alsoAfterStop = false } = {},
): Promise<DeskResult> {
  const deadline = Date.now() + (deps.patienceMs ?? PATIENCE_MS);
  try {
    const result = await withChat(deps.db, chatId, deadline, async (chat, token) => {
      if (chat.status === "superseded") return no("There is a newer chat about this parcel. Please look again.");
      if (chat.status === "opted_out" && !alsoAfterStop) return no("This customer said STOP. Nobody may write to them again.");
      if ((await testRunSecondsLeft(deps.db, chat)) > 0) return no("An automatic test is using this chat. Please wait until it has been quiet for a minute.");
      return work({ chat, token, deadline });
    });
    return result ?? no("This chat does not exist any more.");
  } catch (error) {
    if (error instanceof ChatBusy) return no("The agent is still busy in this chat. Please try again in a moment.");
    if (error instanceof ChatLost) return no("This chat has just changed. Please look again.");
    throw error;
  }
}

async function nameOf({ db }: ChatDeps, userId: string): Promise<string> {
  const user = await db.query.opsUsers.findFirst({ where: eq(opsUsers.id, userId), columns: { username: true } });
  return user?.username ?? "Somebody else";
}

// --- For the background job -------------------------------------------------------------------------

/** After this long without a word or a click, the person has probably gone home. Or on to the next customer. */
const LEFT_ALONE_MINUTES = { solved: 10, unsolved: 60 };

/**
 * Nobody should wait for a person who is not there any more. A chat that was left alone goes back to the agent, and
 * if the customer is still waiting for an answer, onto the list of chats that need a person.
 */
export async function releaseLeftChats({ db }: ChatDeps): Promise<number> {
  const { solved, unsolved } = LEFT_ALONE_MINUTES;
  const minutes = sql`case when ${conversations.status} = 'resolved' then ${solved}::int else ${unsolved}::int end`;
  const left = await db
    .select({ id: conversations.id, handledAt: conversations.handledAt })
    .from(conversations)
    .where(
      and(
        isNotNull(conversations.handledBy),
        ne(conversations.status, "superseded"),
        lt(conversations.handledAt, sql`now() - ${minutes} * interval '1 minute'`),
      ),
    )
    .limit(50);
  let released = 0;
  for (const { id, handledAt } of left) {
    try {
      const isDone = await withChat(db, id, Date.now(), async (chat, token) => {
        if (chat.handledAt?.getTime() !== handledAt?.getTime()) return false; // They have just come back.
        const status = (await isWaitingForAnswer(db, id)) ? "needs_human" : chat.status;
        await db.transaction(async (tx) => {
          await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
          await updateChat(tx, id, token, { status, ...backToAgent(chat) });
          await addToTimeline(tx, chat, "desk.left_alone", "agent", "Nobody from the team is here any more, so the agent answers again");
          if (status === "needs_human" && chat.status !== status) await addToTimeline(tx, chat, "chat.needs_human", "agent", "A person needs to take over");
        });
        return true;
      });
      if (isDone) released++;
    } catch (error) {
      if (!(error instanceof ChatBusy) && !(error instanceof ChatLost)) throw error;
    }
  }
  return released;
}

/** A "thanks" at the end needs no answer. */
async function isWaitingForAnswer(db: Db, chatId: string): Promise<boolean> {
  const last = await db.query.messages.findFirst({
    where: eq(messages.conversationId, chatId),
    orderBy: desc(messages.id),
    columns: { sender: true, trace: true },
  });
  const reading = last?.trace?.reading;
  return last?.sender === "customer" && !(reading && isSmallTalk(reading));
}
