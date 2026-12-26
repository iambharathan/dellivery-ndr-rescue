import { describe, expect, it } from "vitest";
import { carryOn, pickUp, remind } from "@/agent/decide";
import { slotProblem } from "@/agent/slots";
import type { Question } from "@/agent/state";
import type { WriteIntent } from "@/tms/types";
import { PureChat } from "../support/pure-chat";

/**
 * Thousands of chats in which the customer says anything at any time: a new address, "yes", an insult, "call me", "yes".
 * Nobody writes like that, but every path through the rules comes up. Whatever they say, four laws hold:
 *
 * 1. The agent changes only what its question has just named. STOP is the one exception.
 * 2. It books only a day and a time with deliveries.
 * 3. It never sends a courier to an address in doubt, unless the customer has just seen that address and said yes.
 * 4. Who wants it at the old address after all gets it there, also when the new one is in the TMS already.
 *
 * For the last two, the test keeps its own books. It does not ask the agent what it remembers.
 */
const CHATS = 3_000;
const MESSAGES = 9;

/** From here on, nobody should drive to the address on the parcel. */
const NEW_OR_WRONG = [
  "I have moved. Flat 5, MG Road, near City Mall, Bengaluru 560001",
  "Flat 5, MG Road, near City Mall, Bengaluru 560034",
  "Flat 5, MG Road, Bengaluru",
  "my new address is 12 Church Street, Bengaluru",
  "the address is wrong",
  "mera address galat hai",
];
const THE_OLD_ONE = ["deliver to the old address", "purane address pe hi bhej do"];
const FINE = ["the address is correct", "address sahi hai", "my address has not changed"];
const YES = ["yes", "haan"];
const ANYTHING = [
  ...["no", "thanks", "hello", "blargh foo", "zzz qqq"],
  ...["Monday evening", "tomorrow morning", "evening", "not tomorrow", "on Sunday", "any time", "change the day", "I will tell you later"],
  ...["560034", "560001", "near City Mall", "there is no landmark"],
  ...["I have no cash", "I will pay online", "I will pay cash", "change the payment", "give me a discount"],
  ...["cancel it", "I don't want it", "cancel it or come on Monday", "what is in the parcel?", "who won the match?"],
  ...["I want to talk to a person", "you idiots, bloody thieves"],
  ...["I have already paid", "I can't do UPI", "no cash today, come tomorrow", "Can't you come today evening?", "yes, why not", "Alright, Monday evening is fine"],
  ...["Tomorrow evening, no, make it Monday", "I refused it by mistake", "I ordered it by mistake", "it was delivered yesterday", "Cancel it. Actually no, I want it"],
];
const FAILURES = [
  { reasonCode: "CUSTOMER_NOT_REACHABLE" },
  { reasonCode: "COD_NOT_READY" },
  { reasonCode: "FUTURE_DELIVERY_REQUESTED" },
  { reasonCode: "CUSTOMER_REFUSED" },
  { reasonCode: "ADDRESS_ISSUE", courierRemark: "Address not found" },
  { reasonCode: "ADDRESS_ISSUE", courierRemark: "House number missing" },
  { reasonCode: "ADDRESS_ISSUE", courierRemark: "Landmark needed" },
  { reasonCode: "ADDRESS_ISSUE", courierRemark: "Pincode mismatch" },
];

/** The same numbers in every run, so that a chat that fails here also fails on your computer. */
function dice(seed: number) {
  const next = () => (seed = (seed * 1_103_515_245 + 12_345) & 0x7fffffff) / 0x7fffffff;
  return { chance: next, pick: <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]! };
}

const inOrder = (changes: WriteIntent[]) => changes.map((change) => JSON.stringify(Object.entries(change).sort()));
const showsAnAddress = (question: Question | null) =>
  question?.ask === "yes_no" && (question.showAddress || question.offer.some(({ action }) => action === "address"));

function play(number: number) {
  const { chance, pick } = dice(number + 1);
  const failure = pick(FAILURES);
  const chat = new PureChat(failure);
  chat.pincodes = { "560001": "not_served" };
  const story = [JSON.stringify(failure)];
  const broken: string[] = [];
  const old = chat.facts.address.line1;
  let isInDoubt = failure.reasonCode === "ADDRESS_ISSUE";
  let wantsTheOldOne = false;
  let bookings = 0;

  for (let i = 0; i < MESSAGES; i++) {
    const { state, status } = chat.last;
    if (chance() < 0.06 && status !== "closed") {
      const now = { state, facts: chat.facts, now: chat.now };
      const event = pick(["a person gives the chat back", "a reminder", "a call"]);
      if (event !== "a person gives the chat back" && !state.question) continue;
      chat.last = event === "a reminder" ? remind(now) : event === "a call" ? pickUp({ ...now, status }) : carryOn(now);
      story.push(`(${event})`, `agent: ${chat.text}`);
      continue;
    }

    const words = chance();
    const text = words < 0.25 ? pick(YES) : words < 0.45 ? pick(NEW_OR_WRONG) : words < 0.48 ? pick(FINE) : words < 0.49 ? "STOP" : words < 0.55 ? pick(THE_OLD_ONE) : pick(ANYTHING);
    const before = chat.sent.length;
    chat.say(text);
    const sent = chat.sent.slice(before);
    story.push(`customer: ${text}`, `agent: ${chat.text}`);

    if (text === "STOP") {
      if (inOrder(sent).join() !== inOrder([{ action: "opt_out" }]).join()) broken.push("did not stop");
      break; // From here on, the app does not even show the agent what they write.
    }
    const named = state.question?.ask === "yes_no" ? state.question.offer.map((change) => withReasonOf(change, sent)) : [];
    if (sent.length > 0 && inOrder(sent).join() !== inOrder(named).join()) broken.push("changed something that its question had not named");

    const booking = sent.find((change) => change.action === "reattempt");
    if (booking) bookings++;
    if (booking && slotProblem(booking, chat.now)) broken.push("booked a day or a time without deliveries");
    if (booking && isInDoubt && !showsAnAddress(state.question)) broken.push("sent a courier to an address in doubt");
    if (booking && wantsTheOldOne && chat.facts.address.line1 !== old) broken.push("sent a courier to the new address, and they wanted the old one");

    if (booking || (sent.length > 0 && showsAnAddress(state.question))) isInDoubt = false;
    if (FINE.includes(text)) isInDoubt = false;
    // A "no" to the old address that we show them, or "the address is correct" about the new one: they have changed their mind.
    if (FINE.includes(text) || text === "no") wantsTheOldOne = false;
    if (NEW_OR_WRONG.includes(text) && sent.length === 0) [isInDoubt, wantsTheOldOne] = [true, false];
    // Unless they say it about the address that they see in our question.
    if (THE_OLD_ONE.includes(text)) [isInDoubt, wantsTheOldOne] = [!showsAnAddress(state.question), true];
  }
  return { broken: broken.map((law) => `${law}\n${story.join("\n")}`), bookings };
}

/** The agent may write a better reason for a return than the one in its question. Only ops and the seller see it. */
const withReasonOf = (change: WriteIntent, sent: WriteIntent[]): WriteIntent =>
  change.action === "rto" ? (sent.find(({ action }) => action === "rto") ?? change) : change;

describe("whatever the customer says, in any order", () => {
  it("the agent changes only what it has just asked about, and nobody drives in vain", () => {
    const chats = Array.from({ length: CHATS }, (_, number) => play(number));
    expect(chats.flatMap(({ broken }) => broken).slice(0, 3)).toEqual([]);
    // And the test is worth something only if a lot of parcels get booked in it.
    expect(chats.reduce((sum, { bookings }) => sum + bookings, 0)).toBeGreaterThan(CHATS / 3);
  });
});
