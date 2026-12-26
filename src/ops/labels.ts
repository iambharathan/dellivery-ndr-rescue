import { LANGUAGES } from "@/agent/language";
import { STANDARD, type BrandPolicy } from "@/agent/policy";
import type { DayRef, Reading, Say } from "@/agent/reading";
import type { ChatStatus } from "@/agent/state";
import type { Conversation, Message, tmsCalls } from "@/db/schema";
import type { View } from "./chats";

/** Words and colours for people who do not read code. */

export type Tone = "good" | "wait" | "bad" | "desk" | "calm";

export const CHAT_STATUS: Record<ChatStatus, { text: string; tone: Tone }> = {
  open: { text: "Waiting for the customer", tone: "wait" },
  resolved: { text: "Solved", tone: "good" },
  needs_human: { text: "Needs a person", tone: "bad" },
  closed: { text: "Closed", tone: "calm" },
  opted_out: { text: "Opted out", tone: "calm" },
  superseded: { text: "Replaced by a newer chat", tone: "calm" },
};

export const VIEW_NAMES: Record<View, string> = {
  needs_person: "Needs a person",
  with_person: "With a person",
  agent: "With the agent",
  solved: "Solved",
  ended: "Ended",
};

/** Where a chat came from. */
export const CHANNEL_NAMES: Record<Conversation["channel"], string> = {
  web: "From the TMS feed",
  demo: "Test delivery",
  eval: "API test run",
};

export const SENDERS: Record<Message["sender"], string> = { customer: "Customer", agent: "Agent", ops: "Team" };

/** Where a chat stands, in two or three words. */
export function standing(chat: {
  status: ChatStatus;
  handledBy: string | null;
  hasStuckWrite: boolean;
  lastSender: Message["sender"] | null;
}): { text: string; tone: Tone } {
  if (chat.handledBy) return { text: `With ${chat.handledBy}`, tone: "desk" };
  if (chat.hasStuckWrite) return { text: "TMS change is stuck", tone: "bad" };
  // For a second or two, or longer while the TMS is slow.
  if (chat.status === "open" && chat.lastSender === "customer") return { text: "Agent is answering", tone: "wait" };
  return CHAT_STATUS[chat.status];
}

const REASONS: Record<string, string> = {
  CUSTOMER_NOT_REACHABLE: "Customer not reachable",
  ADDRESS_ISSUE: "Address problem",
  COD_NOT_READY: "Cash not ready",
  CUSTOMER_REFUSED: "Customer refused",
  FUTURE_DELIVERY_REQUESTED: "Asked for a later day",
};
export const reasonText = (code: string): string => REASONS[code] ?? sentence(code);

const PARCEL_STATUS: Record<string, string> = {
  NDR: "Delivery failed",
  REATTEMPT_SCHEDULED: "New delivery booked",
  RTO_CONFIRMED: "Going back to the seller",
};
export const parcelStatusText = (code: string): string => PARCEL_STATUS[code] ?? sentence(code);

export const LANGUAGE_NAMES = { en: "English", hinglish: "Hinglish", hi: "Hindi", ta: "Tamil" } as const;

/** What a brand wants differently from the standard: "Formal tone, no online payment". Null when it is nothing. */
export function policyText({ tone, may, languages }: BrandPolicy): string | null {
  const notes = [
    tone !== STANDARD.tone && `${tone} tone`,
    !may.includes("address") && "a person saves new addresses",
    !may.includes("prepaid") && "no online payment",
    !may.includes("rto") && "a person decides about returns",
    languages.length < LANGUAGES.length && `writes only ${languages.map((one) => LANGUAGE_NAMES[one]).join(" and ").replace(/ and (?=.* and )/g, ", ")}`,
  ].filter((note) => note !== false);
  if (notes.length === 0) return null;
  const text = notes.join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Why the AI gave no answer. The codes come from src/ai/model.ts. */
export function aiFailure(outcome: string): string {
  if (/credit|quota/.test(outcome)) return "the account has no credit left";
  if (/^40[13]/.test(outcome)) return "the key is not accepted";
  if (/timeout/i.test(outcome)) return "it takes too long";
  return outcome;
}

/** "SOME_NEW_CODE" becomes "Some new code". */
function sentence(code: string): string {
  const words = code.toLowerCase().replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Long enough to compare, short enough for a table. */
export function duration(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return "under 1 min";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day" : `${days} days`;
}

/** Enough to recognise a number on a list, not enough to misuse it. */
export const maskPhone = (phone: string): string => `•••••• ${phone.slice(-4)}`;

const HEARD: Record<Say, string> = {
  opt_out: "STOP",
  yes: "yes",
  no: "no",
  change: "wants something else",
  change_when: "wants another day or time",
  change_payment: "wants to pay in another way",
  no_landmark: "says there is no landmark",
  old_address: "wants the old address",
  has_paid: "says they have paid",
  not_yet: "will tell us later",
  deliver: "wants the parcel",
  return: "wants to send it back",
  pay_online: "wants to pay online",
  pay_cash: "will pay cash",
  no_cash: "has no cash",
  discount: "asks for money off or back",
  address_ok: "address is right",
  address_wrong: "address is wrong",
  received: "already has it",
  human: "wants a person",
  wrong_number: "says we have the wrong number",
  question: "asks about the order",
  off_topic: "talks about something else",
  abuse: "abusive",
  thanks: "greeting or thanks",
};
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function dayText(day: DayRef): string {
  switch (day.kind) {
    case "in_days":
      return ["today", "tomorrow"][day.days] ?? `in ${day.days} days`;
    case "weekday":
      return WEEKDAYS[day.weekday]!;
    case "date":
      return day.month ? `${day.day}/${day.month}` : `the ${day.day}.`;
    case "later":
      return "later than we can book";
  }
}

/** What the agent understood in a message, as short notes: "wants the parcel", "day: tomorrow". */
export function heard({ says, day, slot, address, unread, times }: Reading): string[] {
  const notes = says.map((say) => HEARD[say]);
  if (day) notes.push(`day: ${dayText(day)}`);
  if (slot) notes.push(`time: ${slot}`);
  const refused = (times?.refused ?? []).map((time) => [time.day && dayText(time.day), time.slot].filter(Boolean).join(" "));
  if (refused.length > 0) notes.push(`does not suit: ${refused.join(", ")}`);
  for (const [part, value] of Object.entries(address ?? {})) {
    if (value) notes.push(`${part === "line1" ? "address" : part}: ${value}`);
  }
  if (unread.length > 0) notes.push(`not understood: ${unread.join(" ")}`);
  return notes;
}

type Call = typeof tmsCalls.$inferSelect;

/** One HTTP call to the TMS in plain words. Lost replies are the interesting ones. */
export function callText({ method, outcome, httpStatus, detail, replayed, latencyMs, waitedMs }: Call): { text: string; tone: Tone } {
  const took = `${(latencyMs / 1000).toFixed(1)} s`;
  const waited = waitedMs > 1_000 ? `, after waiting ${Math.round(waitedMs / 1000)} s for the rate limit` : "";
  switch (outcome) {
    case "ok":
      if (replayed) return { text: `already done before, not done twice (${took}${waited})`, tone: "good" };
      return { text: `OK (${took}${waited})`, tone: "good" };
    case "rejected":
      return { text: `refused: ${detail} (${took}${waited})`, tone: "bad" };
    case "rate_limited":
      return { text: "too many calls this minute, trying again later", tone: "wait" };
    case "no_answer": {
      const why = httpStatus === null ? `no reply, gave up after ${took}` : `error ${httpStatus} after ${took}`;
      // Asking a second time never does harm. Only after a change does it matter what the TMS has done.
      return { text: `${why}${waited}${method === "GET" ? "" : ". It may or may not have worked"}`, tone: "wait" };
    }
  }
}
