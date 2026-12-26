import type { Slot } from "@/tms/types";
import type { Language } from "./language";

/** The things a customer can say that change what we do. One message can say several. The AI chooses from this list. */
export const SAYS = [
  "opt_out", // stop messaging me
  "yes",
  "no",
  "change", // wants something else than we offered, but does not say what
  "not_yet", // has to ask somebody first, or will tell us later
  "deliver", // wants the parcel
  "return", // does not want it, or never ordered it
  "pay_online",
  "pay_cash",
  "no_cash",
  "discount", // wants a discount, a refund or something free
  "address_ok",
  "address_wrong",
  "received", // says the parcel has already arrived
  "human", // wants to talk to a person
  "wrong_number", // we are writing to somebody else than the customer
  "question", // about this order
  "off_topic",
  "abuse",
  "thanks",
] as const;
/**
 * Only our rules tell these apart: "another time" and "the payment" from "change" (they say what to change, but not
 * into what), "there is no landmark here" from "no" (it is no answer to "shall we come tomorrow?"), "then deliver
 * to the old address" from "the address is right" (it is no yes to the new one that we have just asked about), and
 * "I have already paid" from "I want to pay online".
 */
export type Say = (typeof SAYS)[number] | "change_when" | "change_payment" | "no_landmark" | "old_address" | "has_paid";

/** A day the way people say it. Code turns it into a date (see slots.ts), never the reader. */
export type DayRef =
  | { kind: "in_days"; days: number }
  /** 0 is Sunday. */
  | { kind: "weekday"; weekday: number }
  | { kind: "date"; day: number; month: number | null }
  /** Some time beyond the days we can book, such as "next week". */
  | { kind: "later" };

export interface Time {
  day: DayRef | null;
  slot: Slot | "any" | null;
}

/** What the customer wrote about the address. The pincode is kept as typed, even when it is wrong. */
export interface AddressParts {
  line1: string | null;
  landmark: string | null;
  city: string | null;
  pincode: string | null;
}

/** What one message means. Everything after this point works with it, never with the raw text. */
export interface Reading {
  language: Language | null;
  says: Say[];
  day: DayRef | null;
  slot: Slot | "any" | null;
  address: AddressParts | null;
  /** What they call wrong, without the right one: "the landmark is wrong". "address" is all of it. */
  wrong?: "address" | "number" | "landmark" | "pincode";
  /** Words we could not place. Empty means that every word was understood. */
  unread: string[];
  /** Only from the rules: all days and times in the message, and those that do not suit the customer. */
  times?: Times;
  /** Only from the rules: they ask us something, and then they say yes. "How long will it take? Yes, that's fine." */
  endsWithYes?: boolean;
}

/** To check the AI with: it may choose between these, but not take one that the customer has just refused. */
export interface Times {
  days: DayRef[];
  slots: (Slot | "any")[];
  refused: Time[];
}

/** "Thanks", "ok" or "hello", and nothing else. */
export function isSmallTalk({ says, day, slot, address, unread }: Reading): boolean {
  return says.every((say) => say === "thanks" || say === "yes") && !day && !slot && !address && unread.length === 0;
}
