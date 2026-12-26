import type { WriteIntent } from "@/tms/types";
import { cityOfPincode } from "./cities";
import { isOtherScript } from "./language";
import type { Part, TextKey } from "./messages";
import { hasHouseNumber, isOnlyADoor } from "./read-address";
import type { AddressParts, Reading, Say } from "./reading";
import {
  firstOpenSlot,
  nearestSlot,
  otherSlotThan,
  slotProblem,
  suggestSlot,
  toDate,
  type DeliverySlot,
} from "./slots";
import { askedPart, type AddressPart, type AgentState, type ChatStatus, type Facts, type Question, type YesNoQuestion } from "./state";

/**
 * The brain of the agent. It gets the state of the chat and one reading, and returns the next state,
 * the reply, and the changes to make in the TMS.
 *
 * It is a pure function: no database, no network, no AI, no clock of its own. The same input always
 * gives the same decision, so every rule here can be tested and explained.
 *
 * The rule that matters most: a change reaches the TMS only when the customer agrees to a question
 * that already named it exactly.
 */

export interface Decision {
  /** The rule that decided. Shown to the ops team next to the message. */
  rule: string;
  state: AgentState;
  status: ChatStatus;
  reply: Part[];
  /** Send these, in this order. The reply then comes from `afterWrites`, once we know how it went. */
  changes: WriteIntent[];
}

/** What the TMS said about the pincode in this message. `unknown`: no answer in time. */
export type PincodeCheck = "served" | "not_served" | "unknown";

interface Turn {
  state: AgentState;
  status: ChatStatus;
  reading: Reading;
  facts: Facts;
  now: Date;
  pincode: PincodeCheck;
}

/** After this many messages in a row that we do not understand, a person takes over. */
const GIVE_UP_AT = 3;

// --- The first message ------------------------------------------------------------------------------

export function openChat(facts: Facts, now: Date, { languageIsGuessed = false } = {}): Decision {
  const { text, issue } = causeOf(facts);
  const state: AgentState = {
    draft: {},
    addressIssue: issue,
    addressWrong: false,
    addressAsks: issue ? 1 : 0,
    question: null,
    stuck: 0,
  };
  const open = (question: Question | null, status: ChatStatus, ...parts: Part[]): Decision => ({
    rule: "open",
    state: { ...state, question },
    status,
    reply: [
      { say: "hello" },
      ...parts,
      ...(question ? [{ say: "question", question } as const] : []),
      ...(languageIsGuessed ? [{ say: "any_language" } as const] : []),
      { say: "how_to_stop" },
    ],
    changes: [],
  });

  if (facts.isReturning) return open(null, "resolved", { say: "returning_already" });
  if (facts.booked) return open(null, "resolved", { say: "all_set" });
  const what: Part = { say: text };
  if (issue) return open({ ask: issue }, "open", what);
  if (text === "refused" || text === "not_ordered") return open(suggestion(facts, now, true), "open", what);
  if (text === "no_cash" && facts.isCod) return open(offer([{ action: "prepaid" }], true), "open", what);
  return open(suggestion(facts, now), "open", what);
}

type Cause = { text: Exclude<TextKey, "bad_pincode" | "not_served" | "waiting_for_tms">; issue: AddressPart | null };

/** Why the delivery failed. The courier's remark says more than the reason code. */
function causeOf({ reasonCode, courierRemark }: Facts): Cause {
  switch (reasonCode) {
    case "ADDRESS_ISSUE":
      // Not just "door": "no answer at door" says nothing about the address.
      if (/house|(?:flat|door)\s*(?:no|number)/i.test(courierRemark)) return { text: "house_missing", issue: "house" };
      if (/landmark/i.test(courierRemark)) return { text: "landmark_missing", issue: "landmark" };
      if (/pin\s?code/i.test(courierRemark)) return { text: "pincode_mismatch", issue: "pincode" };
      return { text: "address_problem", issue: "address" };
    case "CUSTOMER_REFUSED":
      return { text: /not ordered/i.test(courierRemark) ? "not_ordered" : "refused", issue: null };
    case "COD_NOT_READY":
      return { text: "no_cash", issue: null };
    case "FUTURE_DELIVERY_REQUESTED":
      return { text: "later", issue: null };
    case "CUSTOMER_NOT_REACHABLE":
      return { text: "not_reachable", issue: null };
    default:
      return { text: "not_delivered", issue: null };
  }
}

/** The one reminder: the same question again. If the slot we offered is over by now, a new one. */
export function remind({ state, facts, now }: { state: AgentState; facts: Facts; now: Date }): Decision {
  const question = stillPossible(state.question, now) ?? suggestion(facts, now);
  return {
    rule: "no answer: one reminder",
    state: { ...state, question },
    status: "open",
    reply: [{ say: "reminder" }, { say: "question", question }],
    changes: [],
  };
}

/**
 * A person has helped, and hands the chat back. The agent goes on with everything the customer has said in the
 * meantime, and reads it back before it does anything.
 */
export function carryOn({ state, facts, now }: { state: AgentState; facts: Facts; now: Date }): Decision {
  const rule = "back from a person";
  if (facts.booked || facts.isReturning) return { rule, state: idle(state), status: "resolved", reply: [], changes: [] };
  const nothingNew: Reading = { language: null, says: [], day: null, slot: null, address: null, unread: [] };
  const turn: Turn = { state: { ...state, question: null, addressAsks: 0 }, status: "open", reading: nothingNew, facts, now, pincode: "unknown" };
  return { rule, ...nextStep(turn, turn.state) };
}

/** Answers that are also good ones when a person gives them. "I did not understand that" is not. */
const WORTH_SUGGESTING = [
  "the time does not suit",
  "customer wants something",
  "customer said no",
  "discount or refund",
  "question about the order",
  "wants a change",
  "customer needs time",
];

/** What the agent would have said, for a person who has the chat and may not speak the customer's language. */
export function suggestedAnswer({ rule, status, reply }: Decision): Part[] | null {
  return WORTH_SUGGESTING.includes(rule) && status !== "needs_human" && reply.length > 0 ? reply : null;
}

function stillPossible(question: Question | null, now: Date): Question | null {
  if (question?.ask !== "yes_no") return question;
  const offer = question.offer.map((change) =>
    change.action === "reattempt" && slotProblem(change, now) ? { ...change, ...nearestSlot(change, now) } : change,
  );
  return { ...question, offer };
}

// --- Every message after that -----------------------------------------------------------------------

/** From top to bottom. The first rule that applies decides. */
const RULES: [name: string, rule: (turn: Turn) => Omit<Decision, "rule"> | null][] = [
  ["customer said STOP", stopMessages],
  ["wrong number", stayDiscreet],
  ["parcel is going back", explainReturn],
  ["customer agreed", agree],
  ["customer already has it", alreadyReceived],
  ["customer needs time", waitForThem],
  ["the time does not suit", askForAnotherTime],
  ["insists on a pincode", insistsOnPincode],
  ["customer wants something", request],
  ["customer wants a person", askForPerson],
  ["customer said no", decline],
  ["discount or refund", refuseDiscount],
  ["abuse", endPolitely],
  ["question about the order", answerQuestion],
  ["off topic", backToDelivery],
  ["wants a change", askWhatToChange],
  ["small talk", smallTalk],
  ["not understood", notUnderstood],
];

export function decide(turn: Turn): Decision {
  for (const [name, rule] of RULES) {
    const decision = rule(turn);
    if (decision) return { rule: name, ...decision };
  }
  throw new Error("The last rule always decides");
}

/** STOP is absolute: the chat is closed at once, even if the TMS needs longer to hear about it. */
function stopMessages(turn: Turn) {
  if (!has(turn, "opt_out")) return null;
  return { state: idle(turn.state), status: "opted_out" as const, reply: [], changes: [{ action: "opt_out" as const }] };
}

/**
 * Somebody else has this phone. They must not learn more about the customer or the parcel from us, so
 * from here on only a person writes in this chat, also when they say something else later.
 */
function stayDiscreet(turn: Turn) {
  const { isWrongPerson = false } = turn.state;
  if (!isWrongPerson && !has(turn, "wrong_number")) return null;
  return {
    state: { ...idle(turn.state), isWrongPerson: true },
    status: "needs_human" as const,
    reply: [{ say: isWrongPerson ? ("person_is_coming" as const) : ("sorry_wrong_number" as const) }],
    changes: [],
  };
}

function explainReturn(turn: Turn) {
  if (!turn.facts.isReturning) return null;
  // Somebody who changes their mind now needs a person: the TMS would book it, but no courier has it.
  const wantsIt = wantsDelivery(turn) || Boolean(turn.reading.address);
  return say(turn, [{ say: "returning_already" }], { status: wantsIt ? "needs_human" : turn.status });
}

/**
 * The customer agrees to our question. The only rule, besides STOP, that changes anything in the TMS.
 *
 * "Yes" counts when nothing else in the message differs from the offer. When we have read the
 * customer's own words back, saying the same words again counts too.
 */
function agree(turn: Turn) {
  const { state, facts, now } = turn;
  const question = state.question;
  if (question?.ask !== "yes_no" || !matchesOffer(turn, question)) return null;

  // The "yes" may come hours later, when the slot is over.
  const slot = question.offer.find((change) => change.action === "reattempt");
  const problem = slot && slotProblem(slot, now);
  if (problem) return nextStep(turn, { ...state, draft: { ...state.draft, date: slot.date, slot: slot.slot } });

  return {
    state: { ...state, stuck: 0, addressIssue: question.showAddress ? null : state.addressIssue },
    status: turn.status,
    reply: [],
    changes: question.offer.map(withReason(facts)),
  };
}

function matchesOffer(turn: Turn, question: YesNoQuestion): boolean {
  const { reading, now } = turn;
  const { day, slot, address, unread } = reading;
  const find = <A extends WriteIntent["action"]>(action: A) =>
    question.offer.find((c): c is Extract<WriteIntent, { action: A }> => c.action === action);
  const [booking, newAddress, prepaid, rto] = [find("reattempt"), find("address"), find("prepaid"), find("rto")];

  const differs =
    has(turn, "no", "change", "change_when", "change_payment", "not_yet", "address_wrong", "discount") ||
    has(turn, "human", "received", "question", "off_topic", "no_cash") ||
    (day && toDate(day, now) !== booking?.date) ||
    (slot && slot !== "any" && slot !== booking?.slot) ||
    (slot === "any" && !booking) ||
    (address && !(newAddress && sameAddress(address, newAddress))) ||
    (has(turn, "pay_online") && !prepaid) ||
    (has(turn, "pay_cash") && prepaid) ||
    (has(turn, "return") && !rto) ||
    (has(turn, "deliver") && rto);
  if (differs) return false;

  // "The address is correct" confirms what they have told us themselves, but not a slot that we have picked.
  const isTheirAddress = newAddress && !question.ours && has(turn, "address_ok");
  const repeated =
    (!booking || (day && slot)) && (!newAddress || address) && (!prepaid || has(turn, "pay_online")) && (!rto || has(turn, "return"));
  // One word can turn it around: "yes, us time koi ni hoga" is "yes, nobody will be there". So a "yes" with a
  // word we do not know is asked again.
  return unread.length === 0 && Boolean(has(turn, "yes") || isTheirAddress || (!question.ours && repeated));
}

function alreadyReceived(turn: Turn) {
  // Our system says it was not delivered. Somebody has to find out where the parcel is.
  return has(turn, "received") ? handOver(turn) : null;
}

/**
 * "I will ask my mother and tell you". Our question stays open, and nobody is rushed. But when they have
 * already told us something that we can work with, the question about that comes first.
 */
function waitForThem(turn: Turn) {
  const { question } = turn.state;
  if (!has(turn, "not_yet") || hasDetails(turn)) return null;
  if (has(turn, "return", "pay_online", "pay_cash", "no_cash", "human")) return null;
  if (has(turn, "address_wrong") && !askedPart(question)) return null;
  const before = answersFirst(turn);
  return question ? say(turn, [...before, { say: "take_your_time" }], { status: "open" }) : repeat(turn, before);
}

/** "The address is right, but I won't be home then", "I want it, but not at that time": keep the rest, and ask when. */
function askForAnotherTime(turn: Turn) {
  const { state, facts } = turn;
  const slot = state.question ? offeredSlot(state.question) : facts.booked;
  if (!slot || !has(turn, "no") || !has(turn, "deliver", "address_ok") || hasDetails(turn)) return null;
  if (has(turn, "return", "pay_online", "address_wrong", "human")) return null;
  const { state: next } = collect(turn);
  // With a link to pay in the same offer, the "no" may be for that.
  const question: Question = offers(state.question, "prepaid") ? { ask: "change" } : { ask: "day" };
  return askAgainWith({ ...turn, state: { ...next, draft: { ...next.draft, date: undefined, slot: undefined } } }, answersFirst(turn), question);
}

/** "But 560001 is right!" It may well be. We cannot deliver there, so asking again would go round in circles. */
function insistsOnPincode(turn: Turn) {
  const { state, reading } = turn;
  const { question, refusedPincode: refused } = state;
  if (question?.ask !== "pincode" || !refused) return null;
  const typed = reading.address?.pincode;
  const insists = typed ? typed === refused : has(turn, "yes", "address_ok");
  return insists ? handOver(turn, [{ say: "not_served", pincode: refused }]) : null;
}

/** New wishes: collect them, then read them back with the exact date. Nothing is sent to the TMS yet. */
function request(turn: Turn) {
  const { reading, facts } = turn;
  const wishes = has(turn, "deliver", "return", "pay_online", "pay_cash", "no_cash", "address_ok", "address_wrong");
  if (!wishes && !hasDetails(turn)) return null;
  // "Call me", with nothing else to go on, is for a person.
  if (has(turn, "human") && !hasDetails(turn) && !has(turn, "return")) return null;

  const before = answersFirst(turn);
  if (has(turn, "return")) {
    // "Cancel it. Or come on Monday": never guess between the two.
    if (wantsDelivery(turn)) return askAgainWith(turn, before, suggestion(facts, turn.now, true));
    return askAgainWith(turn, before, offer([{ action: "rto", reason: "Customer does not want it" }], false));
  }
  // The TMS can switch a parcel to online payment, but not back.
  if (has(turn, "pay_cash") && !facts.isCod) return handOver(turn);
  if (has(turn, "pay_online") && !facts.isCod) before.push({ say: facts.paymentLink ? "pay_here" : "link_will_come" });

  const { state, parts } = collect(turn);
  before.push(...parts);
  if (parts.some((part) => part.say === "bad_pincode" || part.say === "not_served")) {
    return askAgainWith({ ...turn, state }, before, { ask: "pincode" });
  }
  const isOnlyNoCash = has(turn, "no_cash") && !wantsDelivery(turn) && !reading.address;
  if (isOnlyNoCash && facts.isCod) return askAgainWith({ ...turn, state }, before, offer([{ action: "prepaid" }], true));
  return nextStep(turn, state, before);
}

function askForPerson(turn: Turn) {
  if (!has(turn, "human")) return null;
  // A person will write to them, but nobody should wait for money that we may not promise.
  return handOver(turn, has(turn, "discount") ? [{ say: "no_promise" }] : []);
}

function decline(turn: Turn) {
  const { state, facts, now } = turn;
  if (!has(turn, "no") || has(turn, "yes")) return null;
  const { question, draft } = state;
  switch (question?.ask) {
    case undefined:
      return turn.status === "resolved" ? askAgainWith(turn, [], { ask: "change" }) : null;
    case "landmark":
      return nextStep(turn, { ...state, draft: { ...draft, address: { ...draft.address, landmark: null } } });
    case "day":
      return askAgainWith(turn, [], suggestion(facts, now, true));
    case "change":
      return nextStep(turn, state);
    case "yes_no": {
      const [first, ...others] = question.offer;
      if (question.orReturn) return askAgainWith(turn, [], offer([{ action: "rto", reason: "Customer does not want it" }], false));
      if (others.length > 0 || question.showAddress) return askAgainWith(turn, [], { ask: "change" });
      switch (first?.action) {
        case "rto":
          return nextStep(turn, state);
        case "prepaid":
          return nextStep(turn, { ...state, draft: { ...draft, prepaid: undefined } }, [{ say: "cash_is_fine" }]);
        case "address":
          return nextStep(turn, { ...state, addressIssue: "address", addressWrong: true, draft: { ...draft, address: undefined } });
        default:
          return askAgainWith({ ...turn, state: { ...state, draft: { ...draft, date: undefined, slot: undefined } } }, [], { ask: "day" });
      }
    }
    default:
      return null; // "No" to "what is your pincode?" is not an answer.
  }
}

function refuseDiscount(turn: Turn) {
  if (!has(turn, "discount")) return null;
  const { question } = turn.state;
  if (!question && turn.facts.booked) return repeat(turn, [{ say: "no_promise" }]);
  const isBusy = question && (question.ask !== "yes_no" || !question.ours);
  return askAgainWith(turn, [{ say: "no_promise" }], isBusy ? question : suggestion(turn.facts, turn.now, true));
}

/** No argument, a way to reach a person, and nothing changes in the TMS. */
function endPolitely(turn: Turn) {
  if (!has(turn, "abuse")) return null;
  if (turn.status === "closed") return silence(turn);
  return { state: idle(turn.state), status: "closed" as const, reply: [{ say: "goodbye_after_abuse" as const }], changes: [] };
}

function answerQuestion(turn: Turn) {
  return has(turn, "question") ? repeat(turn, [{ say: "about_order" }]) : null;
}

function backToDelivery(turn: Turn) {
  return has(turn, "off_topic") ? repeat(turn, [{ say: "only_this_parcel" }]) : null;
}

/** They want something else. When they have already said what, the next question is about that. */
function askWhatToChange(turn: Turn) {
  const { state, facts } = turn;
  if (has(turn, "change_when")) {
    const draft = { ...state.draft, date: undefined, slot: undefined };
    return askAgainWith({ ...turn, state: { ...state, draft } }, [], { ask: "day" });
  }
  if (has(turn, "change_payment")) {
    if (facts.isCod) return askAgainWith(turn, [], offer([{ action: "prepaid" }], true));
    return repeat(turn, [{ say: facts.paymentLink ? "pay_here" : "link_will_come" }]);
  }
  return has(turn, "change") ? askAgainWith(turn, [], { ask: "change" }) : null;
}

/** "Hello", "thanks", or a "yes" to a question that needs more than a yes. */
function smallTalk(turn: Turn) {
  const { reading, state } = turn;
  if (reading.unread.length > 0) return null;
  const isAnswerless = state.question !== null && state.question.ask !== "yes_no" && has(turn, "yes", "no");
  return isAnswerless ? null : repeat(turn, []);
}

function notUnderstood(turn: Turn) {
  if (turn.status !== "open") return repeat(turn, []);
  // Telugu, for example. Asking again does not help.
  if (turn.reading.unread.some(isOtherScript)) return handOver(turn, [{ say: "only_these_languages" }]);
  const stuck = turn.state.stuck + 1;
  if (stuck >= GIVE_UP_AT) return handOver(turn);
  // "Yes" and something we could not read: the friendlier way to ask again.
  const decision = repeat(turn, [{ say: has(turn, "yes") ? "to_be_sure" : "not_understood" }]);
  return { ...decision, state: { ...decision.state, stuck } };
}

// --- After the TMS has answered ---------------------------------------------------------------------

export interface WriteOutcome {
  change: WriteIntent;
  status: "confirmed" | "rejected" | "waiting" | "needs_human";
  code: string | null;
}

interface AfterWrites {
  state: AgentState;
  status: ChatStatus;
  /** The parcel as it is now, after the changes. */
  facts: Facts;
  now: Date;
}

/** What to tell the customer, now that we know what really happened. */
export function afterWrites(chat: AfterWrites, outcomes: WriteOutcome[]): Decision {
  const { facts, now } = chat;
  const result = (rule: string, status: ChatStatus, reply: Part[], question: Question | null = null, draft: AgentState["draft"] = {}) => ({
    rule,
    status,
    reply: [...reply, ...(question ? [{ say: "question", question } as const] : [])],
    state: { ...settled(chat.state, outcomes), draft, question, stuck: 0 },
    changes: [],
  });

  // We never write again, whatever the TMS says. The write itself is retried until it is there.
  if (outcomes.some((o) => o.change.action === "opt_out")) return result("opted out", "opted_out", [{ say: "opted_out" }]);

  const reply = doneParts(outcomes);
  const failed = outcomes.find((o) => o.status !== "confirmed");
  if (!failed) {
    if (facts.isReturning || facts.booked) return result("confirmed by the TMS", "resolved", reply);
    // A new address alone brings no parcel. Agree on a day as well.
    return result("confirmed by the TMS", "open", reply, suggestion(facts, now));
  }
  if (failed.status === "waiting") {
    const waiting = outcomes.filter((o) => o.status === "waiting").map((o) => o.change);
    return result("no answer from the TMS yet", "open", [...reply, { say: "waiting_for_tms", changes: waiting }]);
  }
  if (failed.status === "rejected") {
    const { change, code } = failed;
    if (code === "OPTED_OUT") return result("refused by the TMS: opted out", "opted_out", []);
    if (change.action === "reattempt" && (code === "SUNDAY" || code === "BAD_DATE")) {
      const why: Part = { say: code === "SUNDAY" ? "no_sunday" : "slot_over" };
      return result("slot refused by the TMS", "open", [...reply, why], offer([{ action: "reattempt", ...nextBest(change, now) }], true));
    }
    if (change.action === "address" && (code === "NOT_SERVICEABLE" || code === "BAD_PINCODE")) {
      const { line1, landmark, pincode } = change;
      const why: Part = { say: "not_served", pincode };
      const next = result("pincode refused by the TMS", "open", [...reply, why], { ask: "pincode" }, { address: { line1, landmark } });
      return { ...next, state: { ...next.state, refusedPincode: pincode } };
    }
  }
  return result("could not be done in the TMS", "needs_human", [...reply, { say: "could_not_do_it" }]);
}

/**
 * The same after a change by the ops team. The customer gets the confirmation, in their own language. If it
 * did not work, they hear nothing: the person who tried it sees why, and is there to deal with it.
 */
export function afterDeskWrites({ state, status, facts }: AfterWrites, outcomes: WriteOutcome[]): Decision {
  const result = (rule: string, next: ChatStatus, reply: Part[], draft = state.draft) => ({
    rule,
    status: next,
    reply,
    state: { ...settled(state, outcomes), draft, question: null, stuck: 0 },
    changes: [],
  });
  // They have told the person, for example on the phone. "We will not write again" would be one more message.
  if (outcomes.some((o) => o.change.action === "opt_out")) return result("opted out", "opted_out", [], {});
  const reply = doneParts(outcomes);
  if (reply.length === 0) return result("not confirmed by the TMS", status, []);
  // Whoever has this phone, it is not our customer.
  return result("done by the ops team", facts.isReturning || facts.booked ? "resolved" : status, state.isWrongPerson ? [] : reply, {});
}

/** For a chat that a person has: the agent may still report, but it asks nothing. The next word is theirs. */
export function withoutQuestion(decision: Decision, status: ChatStatus): Decision {
  return {
    ...decision,
    state: { ...decision.state, question: null },
    status: decision.status === "open" ? status : decision.status,
    reply: decision.reply.filter((part) => part.say !== "question"),
  };
}

function doneParts(outcomes: WriteOutcome[]): Part[] {
  const changes = outcomes.filter((o) => o.status === "confirmed").map((o) => o.change);
  return changes.length > 0 ? [{ say: "done", changes }] : [];
}

/** A new address that the TMS has saved settles whatever was wrong with the old one. */
function settled(state: AgentState, outcomes: WriteOutcome[]): AgentState {
  const hasNewAddress = outcomes.some((o) => o.change.action === "address" && o.status === "confirmed");
  return hasNewAddress ? { ...state, addressIssue: null, addressWrong: false, addressAsks: 0 } : state;
}

function nextBest(refused: DeliverySlot, now: Date): DeliverySlot {
  const best = nearestSlot({ date: refused.date, slot: refused.slot }, now);
  // The TMS has just refused this very slot. Take the next day.
  return best.date === refused.date && best.slot === refused.slot ? suggestSlot(now, refused.slot) : best;
}

// --- Building the next question ---------------------------------------------------------------------

/** Adds what this message says to what we already know. */
function collect({ state, reading, facts, now, pincode }: Turn): { state: AgentState; parts: Part[] } {
  const has = (say: Say) => reading.says.includes(say);
  const parts: Part[] = [];
  const draft = { ...state.draft };
  let { addressIssue, addressWrong, refusedPincode } = state;

  const given = reading.address;
  if (given) {
    const address = { ...draft.address };
    const { line1, landmark } = onePieceMore(state, given, facts);
    if (line1) address.line1 = line1;
    if (landmark) address.landmark = landmark;
    if (given.city) address.city = given.city;
    if (given.pincode) {
      if (!/^[1-9]\d{5}$/.test(given.pincode)) parts.push({ say: "bad_pincode", pincode: given.pincode });
      else if (pincode === "not_served") parts.push({ say: "not_served", pincode: given.pincode });
      address.pincode = parts.length === 0 ? given.pincode : undefined;
      refusedPincode = parts.some((part) => part.say === "not_served") ? given.pincode : undefined;
    }
    // We ask for a landmark once. Any other answer means there is none.
    if (state.question?.ask === "landmark") address.landmark ??= null;
    draft.address = address;
  } else if (has("address_wrong")) {
    addressIssue ??= "address";
    addressWrong = true;
  } else if (has("address_ok") && !offers(state.question, "address")) {
    addressIssue = null;
    addressWrong = false;
    draft.address = undefined;
  }

  if (reading.day) draft.date = toDate(reading.day, now);
  if (reading.slot) {
    // "Evening is better" keeps the day we have just offered, or booked.
    draft.date ??= currentSlot(state.question, facts, now).date;
    draft.slot = reading.slot === "any" ? firstOpenSlot(draft.date, now) : reading.slot;
  }
  if (has("pay_online") && facts.isCod) draft.prepaid = true;
  if (has("pay_cash")) draft.prepaid = undefined;
  if (has("pay_cash") && offers(state.question, "prepaid")) parts.push({ say: "cash_is_fine" });
  return { state: { ...state, draft, addressIssue, addressWrong, refusedPincode, stuck: 0 }, parts };
}

/**
 * They give us the address piece by piece. We know "Flat 302, Shanti Apartments" and ask for a landmark, and they
 * write "behind City Mall, MG Road". That is one more piece, and not a new home without a number.
 */
function onePieceMore({ draft, question }: AgentState, given: AddressParts, { address: onFile }: Facts): Pick<AddressParts, "line1" | "landmark"> {
  const { line1, landmark, pincode } = given;
  if (!line1 || hasHouseNumber(line1)) return given;
  const isSamePlace = !pincode || pincode === (draft.address?.pincode ?? onFile.pincode);
  if (question?.ask === "landmark" && isSamePlace) return { line1: null, landmark: [landmark, line1].filter(Boolean).join(", ") };
  if (question?.ask === "pincode") {
    const known = draft.address?.line1 ?? onFile.line1;
    if (known.toLowerCase().includes(line1.toLowerCase())) return { line1: null, landmark };
    if (draft.address?.line1) return { line1: `${known}, ${line1}`, landmark };
  }
  return given;
}

/** The next question: the missing part of the address, or a read-back of everything we have. */
function nextStep(turn: Turn, state: AgentState, before: Part[] = []): Omit<Decision, "rule"> {
  const { facts, now } = turn;
  const missing = missingPart(state, facts);
  if (missing) {
    if (state.addressAsks < maxAddressAsks(state)) {
      const why: Part[] = state.draft.address || state.addressAsks === 0 ? [] : [{ say: "need_address" }];
      const next = { ...state, addressAsks: state.addressAsks + 1 };
      return askAgainWith({ ...turn, state: next }, [...before, ...why], { ask: missing });
    }
    // The address we have is wrong, and we cannot get the right one. A courier would come for nothing.
    if (state.draft.address || state.addressWrong) return handOver(turn);
  }
  // Only the courier doubts the address, and the customer talks about the delivery instead. Show it
  // in the read-back, so that one "yes" confirms both.
  const showAddress = missing !== null;

  const { draft } = state;
  const changes: WriteIntent[] = [];
  if (draft.address) changes.push(completeAddress(draft.address, facts));
  if (draft.prepaid) changes.push({ action: "prepaid" });
  if (!draft.date && !draft.slot && changes.length === 0) {
    if (facts.booked) return say({ ...turn, state }, [...before, { say: "all_set" }], { status: "resolved", question: null });
    return askAgainWith({ ...turn, state }, before, { ...suggestion(facts, now), showAddress });
  }

  let isOurs = false;
  if (draft.date || draft.slot) {
    const current = currentSlot(turn.state.question, facts, now);
    let slot: DeliverySlot = { date: draft.date ?? current.date, slot: draft.slot ?? current.slot };
    isOurs = !draft.slot;
    const problem = slotProblem(slot, now);
    if (problem) {
      before = [...before, { say: { sunday: "no_sunday", too_far: "too_far", over: "slot_over" }[problem] } as Part];
      slot = nearestSlot(slot, now);
      isOurs = true;
      state = { ...state, draft: { ...draft, date: undefined } };
    }
    const isBooked = facts.booked?.date === slot.date && facts.booked.slot === slot.slot;
    if (isBooked && changes.length === 0) {
      return say({ ...turn, state: { ...state, draft: {} } }, [...before, { say: "all_set" }], { status: "resolved", question: null });
    }
    changes.push({ action: "reattempt", ...slot });
  }
  return askAgainWith({ ...turn, state }, before, { ...offer(changes, isOurs), showAddress });
}

/** How often we ask for an address before we go another way. */
function maxAddressAsks({ draft, addressIssue, addressWrong }: AgentState): number {
  if (draft.address) return 5; // They are giving it to us, piece by piece.
  return addressIssue === "address" && !addressWrong ? 1 : 2;
}

/**
 * Which part of the address do we still need?
 * A new street needs its own pincode, because the one on file belongs to the old street.
 */
function missingPart({ draft, addressIssue: issue }: AgentState, { address: onFile }: Facts): AddressPart | null {
  const given = draft.address;
  if (!given) return issue;
  if (!given.line1 && (issue === "address" || issue === "house")) return "house";
  const needsPincode = issue === "address" || issue === "pincode" || (given.line1 && issue !== "house" && issue !== "landmark");
  if (!given.pincode && needsPincode) return "pincode";
  const needsLandmark = issue === "landmark" || (given.line1 && !(issue === "house" && onFile.landmark));
  if (given.landmark === undefined && needsLandmark) return "landmark";
  return null;
}

function completeAddress(given: NonNullable<AgentState["draft"]["address"]>, { address: onFile }: Facts): WriteIntent {
  const isNewStreet = given.line1 !== undefined && !isOnlyADoor(given.line1);
  return {
    action: "address",
    // "Flat 302" alone is no address: keep the street we have.
    line1: isNewStreet ? given.line1! : [given.line1, onFile.line1].filter(Boolean).join(", "),
    landmark: given.landmark !== undefined ? given.landmark : isNewStreet ? null : onFile.landmark,
    city: (given.pincode && cityOfPincode(given.pincode)) || given.city || onFile.city,
    pincode: given.pincode ?? onFile.pincode,
  };
}

// --- Small helpers ----------------------------------------------------------------------------------

function has({ reading }: Turn, ...any: Say[]): boolean {
  return any.some((one) => reading.says.includes(one));
}

/** A day, a time or an address: something to work with. */
function hasDetails({ reading }: Turn): boolean {
  return Boolean(reading.day || reading.slot || reading.address);
}

/** What must be said before our next question: no promise about money, and an answer to theirs. */
function answersFirst(turn: Turn): Part[] {
  const parts: Part[] = [];
  if (has(turn, "discount")) parts.push({ say: "no_promise" });
  if (has(turn, "question") && !hasDetails(turn)) parts.push({ say: "about_order" });
  return parts;
}

function wantsDelivery(turn: Turn): boolean {
  return has(turn, "deliver") || turn.reading.day !== null || turn.reading.slot !== null;
}

function offer(changes: WriteIntent[], ours: boolean, orReturn = false): YesNoQuestion {
  return { ask: "yes_no", offer: changes, ours, orReturn, showAddress: false };
}

/** Our own proposal, so that the customer can always answer with one word. */
function suggestion(facts: Facts, now: Date, orReturn = false): YesNoQuestion {
  return offer([{ action: "reattempt", ...suggested(facts, now) }], true, orReturn);
}

function suggested(facts: Facts, now: Date): DeliverySlot {
  const slot = facts.reasonCode === "CUSTOMER_NOT_REACHABLE" ? otherSlotThan(facts.failedAt) : "morning";
  return suggestSlot(now, slot);
}

function offers(question: Question | null, action: WriteIntent["action"]): boolean {
  return question?.ask === "yes_no" && question.offer.some((change) => change.action === action);
}

function offeredSlot(question: Question | null): DeliverySlot | undefined {
  if (question?.ask !== "yes_no") return undefined;
  return question.offer.find((change) => change.action === "reattempt");
}

/** What a half-named slot refers to: "in the morning" or "on Monday" changes one half of this and keeps the other. */
function currentSlot(question: Question | null, facts: Facts, now: Date): DeliverySlot {
  return offeredSlot(question) ?? facts.booked ?? suggested(facts, now);
}

/** Ops and the seller see this reason in the TMS. */
function withReason({ courierRemark }: Facts) {
  return (change: WriteIntent): WriteIntent =>
    change.action === "rto" && /not ordered/i.test(courierRemark)
      ? { ...change, reason: "Customer says they did not order it" }
      : change;
}

function sameAddress(typed: AddressParts, offered: Extract<WriteIntent, { action: "address" }>): boolean {
  const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
  const same = (a: string | null, b: string | null) => a === null || plain(a) === plain(b ?? "");
  return same(typed.line1, offered.line1) && same(typed.landmark, offered.landmark) && same(typed.pincode, offered.pincode);
}

function idle(state: AgentState): AgentState {
  return { ...state, draft: {}, question: null, stuck: 0 };
}

function say(
  turn: Turn,
  reply: Part[],
  { status = turn.status, question = turn.state.question }: { status?: ChatStatus; question?: Question | null } = {},
): Omit<Decision, "rule"> {
  return { state: { ...turn.state, question, stuck: 0 }, status, reply, changes: [] };
}

function askAgainWith(turn: Turn, before: Part[], question: Question): Omit<Decision, "rule"> {
  return say(turn, [...before, { say: "question", question }], { status: "open", question });
}

function silence(turn: Turn): Omit<Decision, "rule"> {
  return { state: turn.state, status: turn.status, reply: [], changes: [] };
}

/** Says something and asks the same question again. Without a question, says where things stand. */
function repeat(turn: Turn, before: Part[]): Omit<Decision, "rule"> {
  const { state, status, facts } = turn;
  if (state.question) return askAgainWith(turn, before, state.question);
  if (status === "closed" && before.length === 0) return silence(turn);
  if (status === "needs_human") return say(turn, [...before, { say: "person_is_coming" }]);
  if (facts.booked) return say(turn, [...before, { say: "all_set" }]);
  return askAgainWith(turn, before, suggestion(facts, turn.now));
}

function handOver(turn: Turn, before: Part[] = []): Omit<Decision, "rule"> {
  return { state: idle(turn.state), status: "needs_human", reply: [...before, { say: "ask_a_person" }], changes: [] };
}
