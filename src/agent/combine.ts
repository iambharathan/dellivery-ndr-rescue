import { isAboutAnAddress } from "./address-line";
import { isOtherScript } from "./language";
import { tidy } from "./read";
import type { DayRef, Reading, Say, Time } from "./reading";
import type { Question } from "./state";

/**
 * Two readers, one reading.
 *
 * The rules always read first: they are free, instant and predictable. The AI reads only what the
 * rules could not read to the end. This file says when we ask it, and how far we trust the answer.
 */

/** What the AI made of a message. */
export interface SecondReading extends Reading {
  /** The AI's own word for it. Not sure means that we go on with the rules alone. */
  isSure: boolean;
  /** The words that were hidden from the AI, and that are not in the address it has found. One of them may be a "not". */
  hidden: string[];
}

export function needsSecondReader(rules: Reading, text: string): boolean {
  // The most frequent answer to "What is the correct pincode?". Nobody can read more in it.
  if (/^\s*\d{3}\s?\d{3}\s*$/.test(text)) return false;
  // STOP counts at once. It must work without the AI, and nothing in the message can outweigh it.
  if (rules.says.includes("opt_out")) return false;
  // Telugu, for example: the masking hides every word of it, so there is nothing left to read.
  if (rules.unread.some(isOtherScript)) return false;
  // Addresses come in more shapes than any rule knows, so there the AI always has a look. But "Sorry, 641012" is only
  // a pincode, beside words we know. And where somebody names two days, or a time that does not suit them, it takes
  // more than words to see which one they want.
  const hasAStreet = Boolean(rules.address?.line1 ?? rules.address?.landmark);
  return rules.unread.length > 0 || hasAStreet || namesTwoTimes(rules);
}

function namesTwoTimes({ times }: Reading): boolean {
  if (!times) return false;
  const { days, slots, refused } = times;
  const twoDays = days.some((day) => days.some((other) => other.kind === day.kind && !isSameDay(day, other)));
  const twoSlots = new Set(slots.filter((slot) => slot !== "any")).size > 1;
  return twoDays || twoSlots || (refused.length > 0 && days.length + slots.length > 0);
}

/**
 * The language is up to the rules, with one exception: the AI knows more Tamil in English letters than our list does.
 * We do not take its word for Hinglish. It says that about English with a "yaar" too, and about Tamil it does not know.
 * If neither of them can tell, the chat stays in the language it is in.
 */
export function combine(rules: Reading, ai: SecondReading | null, question: Question | null): Reading {
  if (!ai?.isSure || rules.says.includes("opt_out")) return rules;

  const isMistaken = isMistakenAboutTheTime(rules, ai);
  if (isMistaken && !rules.day && !rules.slot) return rules;

  const says = new Set(ai.says);
  const wants = says.has("yes") || says.has("deliver") || says.size === 0;
  // "Tomorrow evening pls" is no yes to Monday morning. If the AI has missed the day, the rules have not.
  const missedTheDay = wants && !ai.day && (!ai.slot || ai.slot === rules.slot);
  const { day, slot } = missedTheDay || isMistaken ? rules : ai;

  if (agreesToReturn(question, says) && !isCertain(rules, ai)) return rules;
  // "Hold it, but message me the new date": somebody who waits for our answer does not want silence.
  if (says.has("change") || says.has("not_yet")) says.delete("opt_out");
  // "There is no landmark" is a plain no in the AI's list, which could also answer "shall we come tomorrow?".
  if (rules.says.includes("no_landmark")) {
    if (!rules.says.includes("no")) says.delete("no");
    says.add("no_landmark");
  }
  // The AI's list has no word for these two. See `tidy` for what it makes of them instead.
  for (const say of ["old_address", "has_paid"] as const) if (rules.says.includes(say)) says.add(say);

  // "Which landmark is nearby? Reply NO if there is none." The AI hears nothing in "none", or in "only a name".
  const mayBeNone = question?.ask === "landmark" || question?.ask === "number";
  if (mayBeNone && !ai.address && rules.says.includes("no")) says.add("no");

  const isReadBack = showsAnAddress(question);
  if (isReadBack) for (const objection of rules.says.filter((say) => OBJECTIONS.includes(say))) says.add(objection);
  const address = ai.address && {
    ...ai.address,
    city: ai.address.city ?? rules.address?.city ?? null,
    pincode: ai.address.pincode ?? rules.address?.pincode ?? null,
  };
  return tidy({
    language: ai.language === "ta" && rules.language !== "hi" ? "ta" : rules.language,
    says: [...says],
    day,
    slot,
    address: address ?? (isReadBack ? rules.address : certainly(rules.address)),
    // Only the AI hears it in "What? I never said City Mall". So we cannot tell which part they mean.
    wrong: rules.says.includes("address_wrong") ? rules.wrong : (rules.wrong ?? "address"),
    unread: isReadBack ? rules.unread.filter((word) => ai.hidden.includes(word) || isAboutAnAddress(word)) : [],
    times: rules.times,
    endsWithYes: rules.endsWithYes,
  });
}

/**
 * They see an address in our question, and their yes would send the courier there. The names in it are hidden from the AI,
 * and so it hears a yes in "Flat 15, rest is right", and even in "It's Brigade Road, not MG Road". Its yes alone is not
 * enough here:
 * - What the rules have heard against the address stays, and so does every piece of an address that only they have found.
 * - In "yes, Tower C" the rules do not know the C, and from the AI it was hidden. Nobody has read it, so we ask again.
 * - And so we do for "yes and add gate 2" or "that's my old address". There the AI sees every word, and is mostly right.
 */
function showsAnAddress(question: Question | null): boolean {
  return question?.ask === "yes_no" && (question.showAddress || question.offer.some((change) => change.action === "address"));
}
const OBJECTIONS: Say[] = ["no", "change", "address_wrong"];

/**
 * The AI may choose between the days in a message. But it must not take the one that the customer has just refused, and
 * "29 December" leaves nothing to interpret. Both have happened, in Tamil: "31 is not possible, please come on the 29th".
 */
function isMistakenAboutTheTime({ day, times }: Reading, ai: SecondReading): boolean {
  if (!times) return false;
  const isWritten = times.days.length === 1 && day?.kind === "date" && day.month !== null;
  if (isWritten && ai.day && ai.day.kind !== "date") return true;
  return times.refused.some((refused) => isPartOf(refused, ai));
}

/** "Not in the morning" is part of "Monday morning", and "not on Monday morning" is no part of "Monday evening". */
function isPartOf(refused: Time, chosen: Time): boolean {
  if (!refused.day && !refused.slot) return false;
  const sameDay = !refused.day || (chosen.day !== null && isSameDay(refused.day, chosen.day));
  return sameDay && (!refused.slot || refused.slot === chosen.slot);
}

function isSameDay(a: DayRef, b: DayRef): boolean {
  if (a.kind === "date" && b.kind === "date") return a.day === b.day && (a.month === b.month || a.month === null || b.month === null);
  if (a.kind === "in_days" && b.kind === "in_days") return a.days === b.days;
  if (a.kind === "weekday" && b.kind === "weekday") return a.weekday === b.weekday;
  return a.kind === b.kind;
}

function agreesToReturn(question: Question | null, says: Set<Say>): boolean {
  const isReturn = question?.ask === "yes_no" && question.offer.some((change) => change.action === "rto");
  return isReturn && (says.has("yes") || says.has("return"));
}

/**
 * A return cannot be undone, and "ok, mummy is at home, give it to her" is no yes to it. So the AI's word is not
 * enough: both readers must have heard that the parcel should go back, and nothing that speaks against it.
 * Otherwise we go on with what the rules have read, and as they have not read everything, we ask again.
 */
function isCertain(rules: Reading, ai: SecondReading): boolean {
  return rules.says.includes("return") && ai.says.includes("return") && !rules.says.includes("no") && ai.hidden.length === 0;
}

/**
 * What we keep of the rules' address when the AI has found none. "Flat 15" and a pincode are easy to recognise. A line
 * without a number may be a sentence. The customer confirms the address anyway.
 */
function certainly(address: Reading["address"]): Reading["address"] {
  if (/\d/.test(address?.line1 ?? "")) return address;
  return address?.pincode ? { ...address, line1: null, landmark: null } : null;
}
