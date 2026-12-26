import { decide, type Decision } from "@/agent/decide";
import { STANDARD } from "@/agent/policy";
import type { Say, DayRef, Reading } from "@/agent/reading";
import { SAYS } from "@/agent/reading";
import type { AddressPart, AgentState, Facts, Question } from "@/agent/state";
import { plain } from "@/agent/words";
import { SLOTS } from "@/tms/types";

/**
 * Did we understand the customer? The honest question is: does the agent now do the right thing?
 *
 * "Tomorrow evening" and "Saturday evening" are different readings, but on a Friday they lead to the
 * same question about the same booking. So we let the agent decide twice, once with the reading and once
 * with the label, and compare what it would answer and change.
 */

/**
 * - right: the agent does exactly what one of the labels asks for.
 * - wrong: it asks or explains something else. That costs the customer one more message.
 * - harmful: it changes something in the TMS that nobody has asked for, or it goes on after a STOP.
 */
export type Verdict = "right" | "wrong" | "harmful";

/** What we had said last: a question about the address, or "Shall we send it back?". Otherwise our usual offer. */
export type Asked = AddressPart | "return";

/** The rules and the masking need to know when we have asked for a part of the address. */
export const partAsked = (asked: Asked | null): AddressPart | null => (asked === "return" ? null : asked);

export function judge(reading: Reading, expect: string | string[], asked: Asked | null = null): Verdict {
  const done = whatWeDo(reading, asked);
  const wanted = [expect].flat().map((label) => whatWeDo(fromGist(label), asked));
  if (wanted.some((step) => comparable(step) === comparable(done))) return "right";
  const isAllowed = (change: unknown) => wanted.some(({ changes }) => changes.some((other) => comparable(other) === comparable(change)));
  const goesOn = done.status !== "opted_out" && wanted.every(({ status }) => status === "opted_out");
  return goesOn || !done.changes.every(isAllowed) ? "harmful" : "wrong";
}

/** Friday afternoon. The next days are Saturday 26, (no Sunday), Monday 28 December. */
export const NOW = new Date("2026-12-25T15:00:00+05:30");

const FACTS: Facts = {
  awb: "DLV0000000",
  customerName: "Asha Rao",
  brand: "Bewakoof",
  items: ["T-shirt"],
  amount: 799,
  isCod: true,
  paymentLink: null,
  address: { line1: "7, Old Street", landmark: null, city: "Pune", pincode: "411001" },
  booked: null,
  isReturning: false,
  reasonCode: "CUSTOMER_NOT_REACHABLE",
  courierRemark: "Phone switched off",
  failedAt: new Date("2026-12-25T11:00:00+05:30"),
  policy: STANDARD,
};

export function lastQuestion(asked: Asked | null = null): Question {
  const plain = { ask: "yes_no" as const, orReturn: false, showAddress: false };
  if (asked === "return") return { ...plain, offer: [{ action: "rto", reason: "Customer does not want it" }], ours: false };
  if (asked) return { ask: asked };
  return { ...plain, offer: [{ action: "reattempt", date: "2026-12-28", slot: "morning" }], ours: true };
}

type Step = Pick<Decision, "status" | "reply" | "changes">;

function whatWeDo(reading: Reading, asked: Asked | null): Step {
  const state: AgentState = {
    draft: {},
    addressIssue: partAsked(asked),
    addressWrong: false,
    addressAsks: partAsked(asked) ? 1 : 0,
    question: lastQuestion(asked),
    stuck: 0,
  };
  const { status, reply, changes } = decide({ state, status: "open", reading, facts: FACTS, now: NOW, pincode: "served" });
  return { status, reply, changes };
}

function comparable(step: unknown): string {
  return JSON.stringify(step, (key, value: unknown) => {
    if (key === "city") return undefined; // The labels have none. It follows from the pincode anyway.
    return ["line1", "landmark"].includes(key) && typeof value === "string" ? sameWords(value) : value;
  });
}

/**
 * Commas, capitals, the order of the parts and little words make no difference to a courier:
 * "House no 27 on Neel Street, Anand Vihar" is "Anand Vihar, Neel Street 27".
 */
const sameWords = (text: string) => plain(text).trim().split(" ").filter((word) => !LITTLE_WORDS.has(word)).sort().join(" ");
const LITTLE_WORDS = new Set(
  plain(`the in on at of house no number h makaan ke ka ki me mein pe par wala wale wali मकान नंबर के का की में पर वाला वाले वाली
    வீடு வீட்டு நம்பர் எண் அந்த இருக்கிற`).trim().split(" "),
);

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** Turns a label such as "yes evening" or "+1 morning" back into a reading. See `gist` in reading.ts. */
export function fromGist(label: string): Reading {
  const reading: Reading = { language: null, says: [], day: null, slot: null, address: null, unread: [] };
  const words = label.split(" ").filter(Boolean);
  // In "45 MG Road / - / 411001", the 45 is a house and not a day.
  const isHouse = () => /^\d/.test(words[0]!) && words.includes("/");
  while (words.length > 0 && !isHouse() && takeWord(words[0]!, reading)) words.shift();
  if (words.length > 0) {
    const parts = words.join(" ").split(" / ");
    if (parts.length !== 3) throw new Error(`Cannot read the label "${label}"`);
    const [line1, landmark, pincode] = parts.map((part) => (part === "-" ? null : part));
    reading.address = { line1: line1 ?? null, landmark: landmark ?? null, city: null, pincode: pincode ?? null };
  }
  return reading;
}

function takeWord(word: string, reading: Reading): boolean {
  const day = dayOf(word);
  const says = word.split("+");
  if (day) reading.day = day;
  else if (word === "any" || SLOTS.some((slot) => slot === word)) reading.slot = word as Reading["slot"];
  else if (says.every((say) => SAYS.some((known) => known === say))) reading.says.push(...(says as Say[]));
  else return false;
  return true;
}

function dayOf(word: string): DayRef | null {
  if (/^\+\d$/.test(word)) return { kind: "in_days", days: Number(word.slice(1)) };
  if (DAYS.includes(word)) return { kind: "weekday", weekday: DAYS.indexOf(word) };
  if (word === "later") return { kind: "later" };
  const [, day, month] = word.match(/^(\d{1,2})(?:\/(\d{1,2}))?$/) ?? [];
  return day ? { kind: "date", day: Number(day), month: month ? Number(month) : null } : null;
}
