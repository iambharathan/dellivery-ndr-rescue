import type { WriteIntent } from "@/tms/types";
import { addPiece, doorAndStreet, hasHouseNumber, isAnotherStreet, isOnlyADoor, namesARoad } from "./address-line";
import { cityOfPincode, withoutCity } from "./cities";
import { isOtherScript } from "./language";
import type { Part, TextKey } from "./messages";
import type { Choice } from "./policy";
import type { AddressParts, Reading, Say } from "./reading";
import {
  firstOpenSlot,
  isRefused,
  nearestSlot,
  nothingSuits,
  otherSlotThan,
  slotProblem,
  slotsToOffer,
  suggestSlot,
  toDate,
  type DeliverySlot,
  type RefusedTime,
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
/** The same question again and again, and no answer that we can work with: then too, a person takes over. */
const ASK_AGAIN_AT_MOST = 4;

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
      ...(languageIsGuessed && facts.policy.languages.length > 1 ? [{ say: "any_language" } as const] : []),
      { say: "how_to_stop" },
    ],
    changes: [],
  });

  if (facts.isReturning) return open(null, "resolved", { say: "returning_already" });
  if (facts.booked) return open(null, "resolved", { say: "all_set" });
  const what: Part = { say: text };
  if (issue) return open({ ask: issue }, "open", what);
  if (text === "refused" || text === "not_ordered") return open(suggestion({ state, facts, now }, true), "open", what);
  if (text === "no_cash" && facts.isCod && mayChange(facts, "prepaid")) return open(offer([{ action: "prepaid" }], true), "open", what);
  return open(suggestion({ state, facts, now }), "open", what);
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

/** The one reminder. */
export function remind(chat: { state: AgentState; facts: Facts; now: Date }): Decision {
  return { rule: "no answer: one reminder", status: "open", ...sameQuestion(chat, "reminder") };
}

/** They have picked up the phone: who is calling, and why. */
export function pickUp({ status, ...chat }: { state: AgentState; status: ChatStatus; facts: Facts; now: Date }): Decision {
  return { rule: "the customer has picked up", status, ...sameQuestion(chat, "call_hello") };
}

/** The open question again. If the slot we offered is over by now, a new one. */
function sameQuestion({ state, facts, now }: { state: AgentState; facts: Facts; now: Date }, hello: "reminder" | "call_hello") {
  const question = stillPossible(state, now) ?? suggestion({ state, facts, now });
  const reply: Part[] = [{ say: hello }, { say: "question", question }];
  return { state: { ...state, question, again: undefined }, reply, changes: [] };
}

/**
 * A person has helped, and hands the chat back. The agent goes on with everything the customer has said in the
 * meantime, and reads it back before it does anything.
 */
export function carryOn({ state, facts, now }: { state: AgentState; facts: Facts; now: Date }): Decision {
  const rule = "back from a person";
  if (isAllDone(state, facts)) return { rule, state: { ...idle(state), draft: {} }, status: "resolved", reply: [], changes: [] };
  return { rule, ...goOn({ state: { ...state, addressAsks: 0 }, facts, now }) };
}

/** The next question, after everything that they have told us so far. */
function goOn({ state, facts, now }: Chat, before: Part[] = []): Ruling {
  const nothingNew: Reading = { language: null, says: [], day: null, slot: null, address: null, unread: [] };
  const turn: Turn = { state: idle(state), status: "open", reading: nothingNew, facts, now, pincode: "unknown" };
  return nextStep(turn, turn.state, before);
}

/** The parcel is booked or on its way back, and they have not told us anything else. */
function isAllDone({ draft }: AgentState, facts: Facts): boolean {
  return facts.isReturning || (facts.booked !== null && Object.values(draft).every((wish) => wish === undefined));
}

/** Answers that are also good ones when a person gives them. "I did not understand that" is not. */
const WORTH_SUGGESTING = [
  "another time does not suit",
  "the time does not suit",
  "customer wants something",
  "there is no landmark",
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

function stillPossible({ question, refused }: AgentState, now: Date): Question | null {
  if (question?.ask !== "yes_no") return question;
  const offer = question.offer.map((change) =>
    change.action === "reattempt" && slotProblem(change, now) ? { ...change, ...nearestSlot(change, now, refused) } : change,
  );
  return { ...question, offer };
}

// --- Every message after that -----------------------------------------------------------------------

/** What a rule returns. It has the name from the list below, unless it says otherwise. */
type Ruling = Omit<Decision, "rule"> & { rule?: string };

/** From top to bottom. The first rule that applies decides. */
const RULES: [name: string, rule: (turn: Turn) => Ruling | null][] = [
  ["customer said STOP", stopMessages],
  ["wrong number", stayDiscreet],
  ["parcel is going back", explainReturn],
  ["says they have paid", alreadyPaid],
  ["customer agreed", agree],
  ["customer already has it", alreadyReceived],
  ["customer needs time", waitForThem],
  ["another time does not suit", staysWithTheOffer],
  ["the time does not suit", askForAnotherTime],
  ["insists on a pincode", insistsOnPincode],
  ["customer wants something", request],
  ["customer wants a person", askForPerson],
  ["there is no landmark", goOnWithoutLandmark],
  ["customer said no", decline],
  ["discount or refund", refuseDiscount],
  ["abuse", endPolitely],
  ["question about the order", answerQuestion],
  ["off topic", backToDelivery],
  ["wants a change", askWhatToChange],
  ["small talk", smallTalk],
  ["not understood", notUnderstood],
];

export function decide(message: Turn): Decision {
  const turn = { ...message, state: rememberRefusals(message) };
  for (const [name, rule] of RULES) {
    const decision = rule(turn);
    if (decision) return notInCircles(turn, withinPolicy(turn, { rule: name, ...decision }));
  }
  throw new Error("The last rule always decides");
}

/**
 * "Not tomorrow", "mornings are difficult for me". We do not propose such a time again, in this message or in a later
 * one. When they name it themselves, "okay, then tomorrow", it suits them after all.
 */
function rememberRefusals({ state, reading, now }: Turn): AgentState {
  const { day, slot, times } = reading;
  const date = day && toDate(day, now);
  const suitsNow = (time: RefusedTime) => (!time.date || time.date === date) && (!time.slot || time.slot === slot);
  const added = (times?.refused ?? [])
    .map((time) => ({ date: time.day && toDate(time.day, now), slot: time.slot === "any" ? null : time.slot }))
    .filter((time) => time.date || time.slot);
  const refused = [...(state.refused ?? []).filter((time) => !suitsNow(time)), ...added].slice(-10);
  return refused.length > 0 || state.refused ? { ...state, refused } : state;
}

/**
 * The rules offer only what the brand allows. This is the last check, for a brand that has changed its mind
 * between our question and the "yes": what it does not allow is never sent.
 */
function withinPolicy(turn: Turn, decision: Decision): Decision {
  const isAllowed = decision.changes.every(({ action }) => action === "reattempt" || action === "opt_out" || mayChange(turn.facts, action));
  return isAllowed ? decision : leaveItToTheTeam(turn);
}

/** Counts how often we ask the same question in a row, and remembers a yes that was not clear enough. */
function notInCircles(turn: Turn, decision: Decision): Decision {
  const { question: before, again } = turn.state;
  const { question } = decision.state;
  if (!before || !question || !isTheSame(before, question)) return { ...decision, state: { ...decision.state, again: undefined } };
  const isAskedAgain = decision.reply.some((part) => part.say === "question");
  // Our proposal has become their own wish. The same day, but a step forward.
  const isAStep = before.ask === "yes_no" && question.ask === "yes_no" && before.ours && !question.ours;
  const times = isAStep ? 0 : (again?.times ?? 0) + (isAskedAgain ? 1 : 0);
  if (times > ASK_AGAIN_AT_MOST) return { rule: "going round in circles", ...handOver({ ...turn, state: decision.state }) };
  return { ...decision, state: { ...decision.state, again: { times, heardYes: Boolean(again?.heardYes) || has(turn, "yes") } } };
}

/** "Shall we come tomorrow morning?" and "Please check: tomorrow morning" ask for the same yes. */
function isTheSame(before: Question, now: Question): boolean {
  if (before.ask !== "yes_no" || now.ask !== "yes_no") return before.ask === now.ask;
  // The database gives the fields back in another order.
  const [one, other] = [before, now].map(({ offer }) => JSON.stringify(offer.map((change) => Object.entries(change).sort())));
  return one === other && before.showAddress === now.showAddress;
}

/** STOP is absolute: the chat is closed at once, even if the TMS needs longer to hear about it. */
function stopMessages(turn: Turn) {
  if (!has(turn, "opt_out")) return null;
  return { state: { ...idle(turn.state), draft: {} }, status: "opted_out" as const, reply: [], changes: [{ action: "opt_out" as const }] };
}

/**
 * Somebody else has this phone. They must not learn more about the customer or the parcel from us, so
 * from here on only a person writes in this chat, also when they say something else later.
 */
function stayDiscreet(turn: Turn) {
  const { isWrongPerson = false } = turn.state;
  if (!isWrongPerson && !has(turn, "wrong_number")) return null;
  return {
    state: { ...idle(turn.state), draft: {}, isWrongPerson: true },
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

/** For us it is cash on delivery. Somebody has to look up their payment. But after our link, "I have paid" is no news. */
function alreadyPaid(turn: Turn) {
  return has(turn, "has_paid") && turn.facts.isCod ? handOver(turn) : null;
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
  if (question?.ask !== "yes_no" || !matchesOffer(turn, question) || !isClear(turn, question)) return null;

  // The "yes" may come hours later, when the slot is over. Or the right address is still missing.
  const slot = question.offer.find((change) => change.action === "reattempt");
  if (slot && (slotProblem(slot, now) || isAddressOpen(turn, question))) {
    return nextStep(turn, { ...state, draft: { ...state.draft, date: slot.date, slot: slot.slot } });
  }

  const address = question.showAddress ? { addressIssue: null, addressWrong: false } : {};
  const addressBefore = state.addressBefore ?? (offers(question, "address") ? facts.address : undefined);
  return {
    state: { ...state, ...address, addressBefore, stuck: 0 },
    status: turn.status,
    reply: [],
    changes: question.offer.map(withReason(facts)),
  };
}

function matchesOffer(turn: Turn, question: YesNoQuestion): boolean {
  const { reading, facts, now } = turn;
  const { day, slot, address } = reading;
  const { addressBefore } = turn.state;
  const find = <A extends WriteIntent["action"]>(action: A) =>
    question.offer.find((c): c is Extract<WriteIntent, { action: A }> => c.action === action);
  const [booking, newAddress, prepaid, rto] = [find("reattempt"), find("address"), find("prepaid"), find("rto")];

  // "Yes, to the old address" is a yes only when that is the one they see in our question.
  const showsTheOldOne = newAddress ? addressBefore && sameAddress(addressBefore, newAddress) : question.showAddress;

  const differs =
    has(turn, "no", "change", "change_when", "change_payment", "not_yet", "address_wrong", "discount", "human", "received") ||
    (has(turn, "no_landmark") && newAddress?.landmark) ||
    (has(turn, "old_address") && !showsTheOldOne) ||
    (day && toDate(day, now) !== booking?.date) ||
    (slot && slot !== "any" && slot !== booking?.slot) ||
    (slot === "any" && !booking) ||
    (address && !(newAddress && sameAddress(address, newAddress))) ||
    // Once the parcel is on online payment, "yes, I will pay online" is nothing new. Cash would be.
    (has(turn, "pay_online", "no_cash") && facts.isCod && !prepaid) ||
    (has(turn, "pay_cash") && (prepaid || !facts.isCod)) ||
    (has(turn, "return") && !rto) ||
    (has(turn, "deliver") && rto);
  if (differs) return false;

  // "The address is correct" confirms what they have told us themselves, but not a slot that we have picked.
  const isTheirAddress = newAddress && !question.ours && has(turn, "address_ok");
  const repeated =
    (!booking || (day && slot)) && (!newAddress || address) && (!prepaid || has(turn, "pay_online")) && (!rto || has(turn, "return"));
  return Boolean(has(turn, "yes") || isTheirAddress || (!question.ours && repeated));
}

/**
 * One word can turn it around: "yes, us time koi ni hoga" is "yes, nobody will be there". So a yes with a word that we
 * do not know, or with a question beside it, is asked again. Who then says yes a second time, means it.
 * A return cannot be undone. There they must also say themselves that the parcel should go back.
 */
function isClear(turn: Turn, question: YesNoQuestion): boolean {
  const { reading, state } = turn;
  const asksUs = has(turn, "off_topic") || (has(turn, "question") && !reading.endsWithYes);
  if (reading.unread.length === 0 && !asksUs) return true;
  const isSecondYes = has(turn, "yes") && state.again?.heardYes;
  return Boolean(isSecondYes) && (!offers(question, "rto") || has(turn, "return"));
}

/**
 * They have given us a new address that is not saved yet, or somebody doubts the old one. "Yes, on Monday" does not
 * settle that. Nobody should drive to a wrong address, so the customer must have seen the address in our question.
 */
function isAddressOpen(turn: Turn, question: YesNoQuestion): boolean {
  const { draft, addressIssue } = turn.state;
  if (question.showAddress || offers(question, "address")) return false;
  return Boolean(draft.address || (addressIssue && !has(turn, "address_ok")));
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
  if (has(turn, "return", "pay_online", "pay_cash", "no_cash", "human", "old_address")) return null;
  if (has(turn, "address_wrong") && !askedPart(question)) return null;
  const before = answersFirst(turn);
  return question ? say(turn, [...before, { say: "take_your_time" }], { status: "open" }) : repeat(turn, before);
}

/** "Not on Monday", when we have offered tomorrow evening. That still suits them, so our question stands. */
function staysWithTheOffer(turn: Turn) {
  const { state, reading } = turn;
  const slot = offeredSlot(state.question);
  if (!slot || !refusesATime(turn) || hasDetails(turn) || isRefused(slot, state.refused)) return null;
  const saysMore = reading.says.some((say) => !["yes", "no", "change", "change_when", "deliver", "question", "thanks"].includes(say));
  return saysMore ? null : repeat(turn, answersFirst(turn));
}

/** "The address is right, but I won't be home then", "I want it, but not at that time": keep the rest, and ask when. */
function askForAnotherTime(turn: Turn) {
  const { state, facts } = turn;
  const slot = state.question ? offeredSlot(state.question) : facts.booked;
  if (!slot || !has(turn, "no") || !has(turn, "deliver", "address_ok") || hasDetails(turn)) return null;
  if (has(turn, "return", "pay_online", "address_wrong", "human")) return null;
  const next = { ...turn, state: collect(turn).state };
  // With a link to pay in the same offer, the "no" may be for that.
  const isUnclear = offers(state.question, "prepaid") && !refusesATime(turn);
  return isUnclear ? askAgainWith(withoutTime(next), answersFirst(turn), { ask: "change" }) : askForTheTime(next, answersFirst(turn));
}

/**
 * "But 560001 is right!" It may well be. We cannot deliver there, so asking again would go round in circles. "Ok, then
 * deliver to the old address" is the opposite: they have found a way out themselves.
 */
function insistsOnPincode(turn: Turn) {
  const { state, reading } = turn;
  const { question, refusedPincode: refused } = state;
  if (question?.ask !== "pincode" || !refused) return null;
  const typed = reading.address?.pincode;
  const insists = typed ? typed === refused : has(turn, "yes", "address_ok") && !has(turn, "old_address");
  return insists ? handOver({ ...turn, state: collect(turn).state }, [{ say: "not_served", pincode: refused }]) : null;
}

/** New wishes: collect them, then read them back with the exact date. Nothing is sent to the TMS yet. */
function request(turn: Turn) {
  const { reading, facts } = turn;
  const wishes = has(turn, "deliver", "return", "pay_online", "pay_cash", "no_cash", "address_ok", "address_wrong", "old_address");
  if (!wishes && !hasDetails(turn)) return null;
  // "Call me", with nothing else to go on, is for a person.
  if (has(turn, "human") && !hasDetails(turn) && !has(turn, "return")) return null;

  const before = answersFirst(turn);
  if (has(turn, "return")) {
    // "Cancel it. Or come on Monday": never guess between the two. We ask, about their own Monday.
    if (wantsDelivery(turn)) return askAgainWith(turn, before, deliverOrReturn(facts, wishedSlot(turn)));
    if (!mayChange(facts, "rto")) return leaveItToTheTeam(turn, before);
    return askAgainWith(turn, before, offer([{ action: "rto", reason: "Customer does not want it" }], false));
  }
  // The TMS can switch a parcel to online payment, but not back.
  if (has(turn, "pay_cash") && !facts.isCod) return handOver(turn);
  if (has(turn, "pay_online") && !facts.isCod) before.push({ say: facts.paymentLink ? "pay_here" : "link_will_come" });

  const { state, parts } = collect({ ...turn, state: withoutThisPart(turn.state) });
  before.push(...parts);
  if (parts.some((part) => part.say === "bad_pincode" || part.say === "not_served")) {
    return askAgainWith({ ...turn, state }, before, { ask: "pincode" });
  }
  const isOnlyNoCash = has(turn, "no_cash") && !wantsDelivery(turn) && !reading.address;
  if (isOnlyNoCash && facts.isCod) {
    if (mayChange(facts, "prepaid")) return askAgainWith({ ...turn, state }, before, offer([{ action: "prepaid" }], true));
    if (!has(turn, "pay_online")) before.push({ say: "only_cash" });
  }
  return nextStep(turn, state, before);
}

function askForPerson(turn: Turn) {
  if (!has(turn, "human")) return null;
  // A person will write to them, but nobody should wait for money that we may not promise.
  return handOver(turn, has(turn, "discount") ? [{ say: "no_promise" }] : []);
}

/** "There is no landmark here", which they may say again when we have long asked something else. It is no "no" to that. */
function goOnWithoutLandmark(turn: Turn) {
  if (!has(turn, "no_landmark")) return null;
  const { question } = turn.state;
  const isAboutTheAddress = askedPart(question) || offers(question, "address") || (question?.ask === "yes_no" && question.showAddress);
  return isAboutTheAddress ? nextStep(turn, collect(turn).state) : repeat(turn, []);
}

function decline(turn: Turn) {
  const { state, facts, now } = turn;
  if (!has(turn, "no") || has(turn, "yes")) return null;
  const { question, draft } = state;
  switch (question?.ask) {
    case undefined:
      if (facts.booked && isRefused(facts.booked, state.refused)) return askForTheTime(turn);
      return turn.status === "resolved" ? askAgainWith(turn, [], { ask: "change" }) : null;
    case "number":
    case "landmark":
      return nextStep(turn, collect(turn).state);
    case "day":
      // "Not on Monday" leaves the other days. A plain "no" does not.
      if (refusesATime(turn) && !nothingSuits(now, state.refused)) return askAgainWith(turn, [], suggestion(turn));
      return deliverNowOrReturn(turn);
    case "change":
      return nextStep(turn, state);
    case "yes_no": {
      const [first, ...others] = question.offer;
      // "Not tomorrow" is about the day, whatever else we have asked beside it.
      if (refusesATime(turn) && offeredSlot(question)) return askForTheTime(turn);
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
          return askForTheTime(turn);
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
  return askAgainWith(turn, [{ say: "no_promise" }], isBusy ? question : suggestion(turn, true));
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
  const { facts } = turn;
  if (has(turn, "change_when")) return askForTheTime(turn);
  if (has(turn, "change_payment")) {
    if (facts.isCod && !mayChange(facts, "prepaid")) return repeat(turn, [{ say: "only_cash" }]);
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
  if (!isAnswerless) return repeat(turn, []);
  const next = withoutThisPart(state);
  return next === state ? null : nextStep(turn, next);
}

function notUnderstood(turn: Turn) {
  if (turn.status !== "open") return repeat(turn, []);
  // Telugu, for example. Asking again does not help.
  if (turn.reading.unread.some(isOtherScript)) return handOver(turn, [{ say: "only_these_languages" }]);
  // "It has only a name", when we have asked for the house number.
  const goOn = withoutThisPart(turn.state);
  if (goOn !== turn.state) return nextStep(turn, goOn);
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
  /** A person has this chat. The agent still reports, but it asks nothing: the next word is theirs. */
  hasPerson?: boolean;
}

/** What to tell the customer, now that we know what really happened. */
export function afterWrites(chat: AfterWrites, outcomes: WriteOutcome[]): Decision {
  const { facts, now, hasPerson = false } = chat;
  const state = settled(chat.state, outcomes);
  const result = (rule: string, status: ChatStatus, reply: Part[], wanted: Question | null = null, draft = state.draft) => {
    const question = hasPerson ? null : wanted;
    return {
      rule,
      status: hasPerson && status === "open" ? chat.status : status,
      reply: [...reply, ...(question ? [{ say: "question", question } as const] : [])],
      state: { ...idle(state), draft, question },
      changes: [],
    };
  };

  // We never write again, whatever the TMS says. The write itself is retried until it is there.
  if (outcomes.some((o) => o.change.action === "opt_out")) return result("opted out", "opted_out", [{ say: "opted_out" }], null, {});

  const reply = doneParts(outcomes);
  const failed = outcomes.find((o) => o.status !== "confirmed");
  if (!failed) {
    const rule = "confirmed by the TMS";
    if (isAllDone(state, facts)) return result(rule, "resolved", reply, null, {});
    if (hasPerson) return result(rule, "open", reply);
    // A new address alone brings no parcel. Agree on a day as well, and on everything else that they have told us.
    return { rule, ...goOn({ state, facts, now }, reply) };
  }
  if (failed.status === "waiting") {
    const waiting = outcomes.filter((o) => o.status === "waiting").map((o) => o.change);
    return result("no answer from the TMS yet", "open", [...reply, { say: "waiting_for_tms", changes: waiting }]);
  }
  if (failed.status === "rejected") {
    const { change, code } = failed;
    if (code === "OPTED_OUT") return result("refused by the TMS: opted out", "opted_out", [], null, {});
    if (change.action === "reattempt" && (code === "SUNDAY" || code === "BAD_DATE")) {
      const why: Part = { say: code === "SUNDAY" ? "no_sunday" : "slot_over" };
      const next = offer([{ action: "reattempt", ...nextBest(change, chat) }], true);
      return result("slot refused by the TMS", "open", [...reply, why], next, { ...state.draft, date: undefined, slot: undefined });
    }
    if (change.action === "address" && (code === "NOT_SERVICEABLE" || code === "BAD_PINCODE")) {
      const { line1, landmark, pincode } = change;
      const why: Part = { say: "not_served", pincode };
      const next = result("pincode refused by the TMS", "open", [...reply, why], { ask: "pincode" }, { ...state.draft, address: { line1, landmark } });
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
  const left = settled(state, outcomes);
  const result = (rule: string, next: ChatStatus, reply: Part[], draft = left.draft) => ({
    rule,
    status: next,
    reply,
    state: { ...idle(left), draft },
    changes: [],
  });
  // They have told the person, for example on the phone. "We will not write again" would be one more message.
  if (outcomes.some((o) => o.change.action === "opt_out")) return result("opted out", "opted_out", [], {});
  const reply = doneParts(outcomes);
  if (reply.length === 0) return result("not confirmed by the TMS", status, []);
  // Whoever has this phone, it is not our customer.
  const said = state.isWrongPerson ? [] : reply;
  const rule = "done by the ops team";
  // Who books it by hand, or sends it back, has seen everything else that the customer has told us.
  const isDecided = outcomes.some((o) => o.status === "confirmed" && (o.change.action === "reattempt" || o.change.action === "rto"));
  return isDecided || isAllDone(left, facts) ? result(rule, "resolved", said, {}) : result(rule, status, said);
}

function doneParts(outcomes: WriteOutcome[]): Part[] {
  const changes = outcomes.filter((o) => o.status === "confirmed").map((o) => o.change);
  return changes.length > 0 ? [{ say: "done", changes }] : [];
}

/** What the TMS has confirmed is done. Everything else that they have told us stays. */
function settled(state: AgentState, outcomes: WriteOutcome[]): AgentState {
  const isDone = (action: WriteIntent["action"]) => outcomes.some((o) => o.change.action === action && o.status === "confirmed");
  const draft = { ...state.draft };
  if (isDone("reattempt")) draft.date = draft.slot = undefined;
  if (isDone("prepaid")) draft.prepaid = undefined;
  if (!isDone("address")) return { ...state, draft };
  // A new address settles whatever was wrong with the old one.
  return { ...state, draft: { ...draft, address: undefined }, addressIssue: null, addressWrong: false, addressAsks: 0, refusedPincode: undefined };
}

/** The TMS has just refused this very slot. Take the next one. */
function nextBest({ date, slot }: DeliverySlot, { state, now }: AfterWrites): DeliverySlot {
  const best = nearestSlot({ date, slot }, now, state.refused);
  return best.date === date && best.slot === slot ? suggestSlot(now, slot, state.refused) : best;
}

// --- Building the next question ---------------------------------------------------------------------

/** Adds what this message says to what we already know. */
function collect({ reading, facts, now, pincode, ...turn }: Turn): { state: AgentState; parts: Part[] } {
  const has = (say: Say) => reading.says.includes(say);
  const isBack = has("old_address");
  const state = isBack ? backToTheOldAddress(turn.state, facts) : turn.state;
  const parts: Part[] = [];
  const draft = { ...state.draft };
  let { addressIssue, addressWrong, refusedPincode } = state;
  // We have asked for the part that is wrong. Whatever they answer now, we go on.
  if (draft.address?.wrong && draft.address.wrong === state.question?.ask) draft.address = { ...draft.address, wrong: undefined };

  // "To the old address, 108 Civil Lines": they only repeat what is on the parcel.
  const isRepeated = isBack && reading.address && sameAddress(reading.address, { action: "address", ...facts.address });
  const given = isRepeated ? null : reading.address;
  if (given) {
    const isElsewhere = isAnotherPlace(state, given);
    const address = isElsewhere ? {} : { ...draft.address };
    const { line1, landmark } = isElsewhere ? given : onePieceMore(state, given, facts);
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
    if (state.question?.ask === "landmark" || has("no_landmark")) address.landmark ??= null;
    draft.address = address;
    // They have seen the address that we have, or call it the old one, and correct one piece of it. So the rest is right.
    if (isBack || (state.question?.ask === "yes_no" && state.question.showAddress)) [addressIssue, addressWrong] = [null, false];
  } else if (has("address_wrong")) {
    const { wrong = "address" } = reading;
    addressWrong = true;
    if (draft.address && wrong !== "address") {
      draft.address = { ...draft.address, wrong };
    } else if (offers(state.question, "address") && reading.wrong && !has("yes") && !has("address_ok")) {
      // They see what they have given us, and call it wrong. Then we start again. "This is my new address" is no such word.
      [addressIssue, draft.address] = ["address", undefined];
    } else {
      // Where they see the address on the parcel, and only this part of it is wrong, the rest is right.
      if (state.question?.ask === "yes_no" && state.question.showAddress) addressIssue = null;
      const part = wrong === "number" ? "house" : wrong === "address" ? (addressIssue ?? wrong) : wrong;
      addressIssue = !addressIssue || addressIssue === part ? part : "address";
    }
  } else if (has("address_ok") && !offers(state.question, "address")) {
    [addressIssue, addressWrong, refusedPincode] = [null, false, undefined];
    draft.address = undefined;
  }
  // "Which landmark is nearby? Reply NO if there is none." Where nobody doubts the address, it does not matter.
  const hasNoLandmark = has("no_landmark") || (has("no") && state.question?.ask === "landmark");
  if (!given && !isBack && hasNoLandmark && (draft.address || addressIssue)) draft.address = { ...draft.address, landmark: null };
  const asked = state.question?.ask;
  if (draft.address && (asked === "number" || asked === "street")) draft.address = { ...draft.address, asked: [...(draft.address.asked ?? []), asked] };

  // What they name now counts. The other half stays, unless the two together are a time that they have refused.
  const date = reading.day ? toDate(reading.day, now) : undefined;
  const slot = reading.slot && reading.slot !== "any" ? reading.slot : undefined;
  if (date) {
    draft.date = date;
    if (draft.slot && isRefused({ date, slot: draft.slot }, state.refused)) draft.slot = undefined;
  }
  if (reading.slot) {
    const keepsTheDay = draft.date && (date || !slot || !isRefused({ date: draft.date, slot }, state.refused));
    // "Evening is better" is about the day that we have just offered, or booked.
    if (!draft.date || !keepsTheDay) draft.date = completed({ slot }, { state, facts, now }).date;
    draft.slot = slot ?? firstOpenSlot(draft.date, now, state.refused);
  }
  if (has("pay_online") && facts.isCod) {
    if (mayChange(facts, "prepaid")) draft.prepaid = true;
    else parts.push({ say: "only_cash" });
  }
  if (has("pay_cash")) draft.prepaid = undefined;
  if (has("pay_cash") && offers(state.question, "prepaid")) parts.push({ say: "cash_is_fine" });
  return { state: { ...state, draft, addressIssue, addressWrong, refusedPincode, stuck: 0 }, parts };
}

/**
 * "Then deliver to the old address": what they gave us in its place is off. Our next question shows them the old one,
 * and nothing is booked before their yes to that. If this chat has changed the address in the TMS already, we change
 * it back, in the same way as any new address.
 */
function backToTheOldAddress(state: AgentState, { address: current }: Facts): AgentState {
  const { question, addressBefore: old, draft } = state;
  const settled = { ...state, refusedPincode: undefined, addressWrong: false, addressAsks: 1 };
  if (old && !sameAddress(old, { action: "address", ...current })) {
    return { ...settled, addressIssue: null, draft: { ...draft, address: { ...old, asked: ["number", "street"] } } };
  }
  const hasSeenIt = question?.ask === "yes_no" && question.showAddress;
  return { ...settled, addressIssue: hasSeenIt ? null : "address", draft: { ...draft, address: undefined } };
}

/** Another street with another pincode. The landmark that we know is not near it, and the flat is not theirs. */
function isAnotherPlace({ draft, refusedPincode }: AgentState, { line1, pincode }: AddressParts): boolean {
  const known = draft.address;
  const before = known?.pincode ?? refusedPincode;
  return Boolean(known?.line1 && line1 && pincode && before && pincode !== before && isAnotherStreet(known.line1, line1));
}

/**
 * They give us the address piece by piece, or correct one piece of it. We know "Flat 302, Shanti Apartments" and ask for
 * a landmark, and they write "behind City Mall, MG Road". That is one more piece, and not a new home without a number.
 */
function onePieceMore({ draft, question }: AgentState, given: AddressParts, { address: onFile }: Facts): Pick<AddressParts, "line1" | "landmark"> {
  const { line1, landmark, pincode } = given;
  if (!line1) return given;
  const known = draft.address;
  const isWithoutNumber = !hasHouseNumber(line1) && !isOnlyADoor(line1);
  const isSamePlace = !pincode || pincode === (known?.pincode ?? onFile.pincode);
  if (question?.ask === "landmark" && isSamePlace && isWithoutNumber) return { line1: null, landmark: [landmark, line1].filter(Boolean).join(", ") };
  if (known?.line1) return { line1: addPiece(known.line1, line1), landmark };
  // The street that is on the parcel, once more.
  const isOnFile = question?.ask === "pincode" && onFile.line1.toLowerCase().includes(line1.toLowerCase());
  return isOnFile ? { line1: null, landmark } : given;
}

/** The next question: the missing part of the address, or a read-back of everything we have. */
function nextStep(turn: Turn, state: AgentState, before: Part[] = []): Ruling {
  const { facts, now } = turn;
  const missing = missingPart(state, facts);
  if (missing) {
    // They insist on a pincode that we cannot deliver to. That is for a person, and one knows about it already.
    if (missing === "pincode" && state.refusedPincode && turn.status === "needs_human") {
      return say({ ...turn, state }, [...before, { say: "person_is_coming" }], { question: null });
    }
    if (state.addressAsks < maxAddressAsks(state)) {
      const why: Part[] = state.draft.address || state.addressAsks === 0 ? [] : [{ say: "need_address" }];
      const next = { ...state, addressAsks: state.addressAsks + 1 };
      return askAgainWith({ ...turn, state: next }, [...before, ...why], { ask: missing });
    }
    // The address we have is wrong, and we cannot get the right one. A courier would come for nothing.
    if (state.draft.address || state.addressWrong) return handOver({ ...turn, state }, before);
  }
  if (state.draft.address && !mayChange(facts, "address")) return leaveItToTheTeam({ ...turn, state }, before);
  // Only the courier doubts the address, and the customer talks about the delivery instead. Show it
  // in the read-back, so that one "yes" confirms both.
  const showAddress = missing !== null;

  const { draft } = state;
  const changes: WriteIntent[] = [];
  if (draft.address) changes.push(completeAddress(state, facts));
  if (draft.prepaid) changes.push({ action: "prepaid" });
  if (!draft.date && !draft.slot && changes.length === 0) {
    const { booked } = facts;
    // It is booked, and they want it at "the old address". They should see which one we have before we say "all set".
    const showsBooking = booked && showAddress && has(turn, "old_address");
    if (booked && !showsBooking) return say({ ...turn, state }, [...before, { say: "all_set" }], { status: "resolved", question: null });
    const next = booked ? offer([{ action: "reattempt", ...booked }], false) : suggestion(turn);
    return askAgainWith({ ...turn, state }, before, { ...next, showAddress });
  }

  let isOurs = false;
  if (draft.date || draft.slot) {
    let slot = completed({ date: draft.date, slot: draft.slot }, turn);
    isOurs = !draft.slot;
    const problem = slotProblem(slot, now);
    if (problem) {
      before = [...before, { say: { sunday: "no_sunday", too_far: "too_far", over: "slot_over" }[problem] } as Part];
      slot = nearestSlot(slot, now, state.refused);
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

/** We have asked twice, and get no landmark or no house number. Both are useful, but no reason to stop. */
function withoutThisPart(state: AgentState): AgentState {
  const { question, again, draft } = state;
  const { address } = draft;
  if (!again?.times || !address) return state;
  if (question?.ask === "landmark") return { ...state, draft: { ...draft, address: { ...address, wrong: undefined, landmark: null } } };
  if (question?.ask === "number") {
    return { ...state, draft: { ...draft, address: { ...address, wrong: undefined, asked: [...(address.asked ?? []), "number"] } } };
  }
  return state;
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
function missingPart(state: AgentState, facts: Facts): AddressPart | null {
  const { draft, addressIssue: issue } = state;
  const given = draft.address;
  if (!given) return issue;
  if (given.wrong) return given.wrong;
  const { line1, asked = [] } = given;
  const staysThere = keepsStreet(state, facts);
  if (!line1 && (issue === "address" || issue === "house")) return "house";
  if (line1 && !staysThere && isOnlyADoor(line1)) return "street";
  // "3rd Floor, Maple Heights" is good enough, but not if the courier has missed the house number.
  const hasNumber = line1 && (issue === "house" ? hasHouseNumber(line1) : staysThere || /\d/.test(line1));
  if (line1 && !hasNumber && !asked.includes("number")) return "number";
  if (lacksPincode(state, facts)) return "pincode";
  const needsLandmark = issue === "landmark" || (line1 && !(staysThere && facts.address.landmark));
  if (given.landmark === undefined && needsLandmark) return "landmark";
  return null;
}

type NewAddress = NonNullable<AgentState["draft"]["address"]>;

function lacksPincode(state: AgentState, facts: Facts): boolean {
  const { draft, addressIssue: issue, refusedPincode } = state;
  const { line1, pincode } = draft.address!;
  if (pincode) return false;
  // The courier misses only the house number, and they write "Flat 5, MG Road": then it is still the same area.
  const isSameArea = keepsStreet(state, facts) || ((issue === "house" || issue === "landmark") && !isAnotherCity(draft.address!, facts));
  return refusedPincode !== undefined || issue === "address" || issue === "pincode" || (line1 !== undefined && !isSameArea);
}

/** "Flat 302" alone is no address. Does the street on the parcel complete it? If that may be wrong too, we ask first. */
function keepsStreet({ draft, addressIssue: issue }: AgentState, facts: Facts): boolean {
  const { line1, pincode, asked = [] } = draft.address ?? {};
  if (!line1 || isAnotherCity(draft.address!, facts)) return false;
  if (isOnlyADoor(line1)) return issue !== "address" || asked.includes("street");
  // The courier misses the house number, and they write "Lakshmi Nilayam" or "Flat 5, Shanti Apartments".
  const isSamePincode = !pincode || pincode === facts.address.pincode;
  return (issue === "house" || issue === "landmark") && isSamePincode && !namesARoad(line1);
}

/** "Flat 5, MG Road, Bengaluru", for a parcel on its way to Mumbai. */
function isAnotherCity({ city, pincode }: NewAddress, { address: onFile }: Facts): boolean {
  const theirs = (pincode && cityOfPincode(pincode)) ?? city;
  return theirs !== undefined && theirs !== (cityOfPincode(onFile.pincode) ?? onFile.city);
}

function completeAddress(state: AgentState, facts: Facts): Extract<WriteIntent, { action: "address" }> {
  const { address: onFile } = facts;
  const given = state.draft.address!;
  const isNewStreet = given.line1 !== undefined && !keepsStreet(state, facts);
  // The city belongs to the pincode, so it only changes together with it: never "Bengaluru 400013".
  const city = given.pincode ? (cityOfPincode(given.pincode) ?? given.city ?? onFile.city) : onFile.city;
  const line1 = !given.line1 ? onFile.line1 : isNewStreet ? given.line1 : doorAndStreet(given.line1, onFile.line1);
  return {
    action: "address",
    line1: withoutCity(line1, city),
    landmark: given.landmark !== undefined ? given.landmark : isNewStreet ? null : onFile.landmark,
    city,
    pincode: given.pincode ?? onFile.pincode,
  };
}

/** The address as far as we know it, for the form of the ops team. Without a pincode when we still need the right one. */
export function addressSoFar(state: AgentState, facts: Facts): Facts["address"] {
  if (!state.draft.address) return facts.address;
  const { line1, landmark, city, pincode } = completeAddress(state, facts);
  return lacksPincode(state, facts) ? { line1, landmark, city: state.draft.address.city ?? city, pincode: "" } : { line1, landmark, city, pincode };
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
  return has(turn, "deliver", "old_address") || turn.reading.day !== null || turn.reading.slot !== null;
}

function offer(changes: WriteIntent[], ours: boolean, orReturn = false): YesNoQuestion {
  return { ask: "yes_no", offer: changes, ours, orReturn, showAddress: false };
}

type Chat = Pick<Turn, "state" | "facts" | "now">;

/** Our own proposal, so that the customer can always answer with one word. */
function suggestion(chat: Chat, orReturn = false): YesNoQuestion {
  const slot = suggested(chat);
  return orReturn ? deliverOrReturn(chat.facts, slot) : offer([{ action: "reattempt", ...slot }], true);
}

function refusesATime({ reading }: Turn): boolean {
  return Boolean(reading.times?.refused.length);
}

function withoutTime(turn: Turn): Turn {
  const { state } = turn;
  return { ...turn, state: { ...state, draft: { ...state.draft, date: undefined, slot: undefined } } };
}

/** "Which day and time suit you?" We name only those that they have not refused. */
function askForTheTime(turn: Turn, before: Part[] = []): Ruling {
  const { refused } = turn.state;
  if (nothingSuits(turn.now, refused)) return deliverNowOrReturn(withoutTime(turn), before);
  return askAgainWith(withoutTime(turn), before, { ask: "day", ...(refused?.length ? { without: refused } : {}) });
}

/** No day suits them. If we may not offer a return either, a person has to talk to them. */
function deliverNowOrReturn(turn: Turn, before: Part[] = []): Ruling {
  const { facts, state, now } = turn;
  if (!mayChange(facts, "rto")) return leaveItToTheTeam(turn, before);
  const why: Part[] = nothingSuits(now, state.refused) ? [{ say: "too_far" }] : [];
  return askAgainWith(turn, [...before, ...why], suggestion(turn, true));
}

/** "Yes" to get it, "no" to send it back. Where the agent may not send anything back, only the first half. */
function deliverOrReturn(facts: Facts, slot: DeliverySlot): YesNoQuestion {
  return offer([{ action: "reattempt", ...slot }], true, mayChange(facts, "rto"));
}

function mayChange({ policy }: Facts, action: Choice): boolean {
  return policy.may.includes(action);
}

function suggested({ state, facts, now }: Chat): DeliverySlot {
  const slot = facts.reasonCode === "CUSTOMER_NOT_REACHABLE" ? otherSlotThan(facts.failedAt) : "morning";
  return suggestSlot(now, slot, state.refused);
}

function offers(question: Question | null, action: WriteIntent["action"]): boolean {
  return question?.ask === "yes_no" && question.offer.some((change) => change.action === action);
}

function offeredSlot(question: Question | null): DeliverySlot | undefined {
  if (question?.ask !== "yes_no") return undefined;
  return question.offer.find((change) => change.action === "reattempt");
}

/**
 * "In the evening" and "on Monday" name only one half of a slot. The other half comes from the slot that we have just
 * offered or booked, unless that is a time they have refused: then from the next one that they have not.
 */
function completed({ date, slot }: Partial<DeliverySlot>, chat: Chat): DeliverySlot {
  const { state, facts, now } = chat;
  const current = offeredSlot(state.question) ?? facts.booked ?? suggested(chat);
  const wish = { date: date ?? current.date, slot: slot ?? current.slot };
  if (!isRefused(wish, state.refused)) return wish;
  const open = slotsToOffer(now, state.refused).filter((one) => (!date || one.date === date) && (!slot || one.slot === slot));
  return open.find((one) => one.slot === wish.slot) ?? open[0] ?? wish;
}

/** The time they have named, as far as we can deliver then. */
function wishedSlot(turn: Turn): DeliverySlot {
  const { state, now } = turn;
  const { date, slot } = collect({ ...turn, state: { ...state, draft: {} } }).state.draft;
  const wish = completed({ date, slot }, turn);
  return slotProblem(wish, now) ? nearestSlot(wish, now, state.refused) : wish;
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
  // "Yes, Flat 5" repeats a part of "Flat 5, MG Road".
  const line1 = typed.line1 && addPiece(offered.line1, typed.line1);
  return same(line1, offered.line1) && same(typed.landmark, offered.landmark) && same(typed.pincode, offered.pincode);
}

/** Nothing is asked. What they have told us stays: it fills the forms of the ops team, and the agent goes on with it later. */
function idle(state: AgentState): AgentState {
  return { ...state, question: null, stuck: 0, again: undefined };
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
  return askAgainWith(turn, before, suggestion(turn));
}

/** The brand wants a person to decide about this. */
function leaveItToTheTeam({ state, status }: Turn, before: Part[] = []): Decision {
  return {
    rule: "the brand leaves this to a person",
    state: idle(state),
    status: "needs_human",
    reply: [...before, { say: status === "needs_human" ? "person_is_coming" : "team_decides" }],
    changes: [],
  };
}

function handOver(turn: Turn, before: Part[] = []): Omit<Decision, "rule"> {
  return { state: idle(turn.state), status: "needs_human", reply: [...before, { say: "ask_a_person" }], changes: [] };
}
