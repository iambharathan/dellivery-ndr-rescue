import { isOtherScript } from "./language";
import { tidy } from "./read";
import type { Reading, Say } from "./reading";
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
  /** Some words were hidden from the AI, so it may have missed a "not". */
  hasHiddenWords: boolean;
}

export function needsSecondReader(rules: Reading, text: string): boolean {
  // The most frequent answer to "What is the correct pincode?". Nobody can read more in it.
  if (/^\s*\d{3}\s?\d{3}\s*$/.test(text)) return false;
  // STOP counts at once. It must work without the AI, and nothing in the message can outweigh it.
  if (rules.says.includes("opt_out")) return false;
  // Telugu, for example: the masking hides every word of it, so there is nothing left to read.
  if (rules.unread.some(isOtherScript)) return false;
  // Addresses come in more shapes than any rule knows, so there the AI always has a look.
  return rules.unread.length > 0 || rules.address !== null;
}

/**
 * The language is up to the rules, with one exception: the AI knows more Tamil in English letters than our list does.
 * We do not take its word for Hinglish. It says that about English with a "yaar" too, and about Tamil it does not know.
 * If neither of them can tell, the chat stays in the language it is in.
 */
export function combine(rules: Reading, ai: SecondReading | null, question: Question | null): Reading {
  if (!ai?.isSure || rules.says.includes("opt_out")) return rules;

  const says = new Set(ai.says);
  const wants = says.has("yes") || says.has("deliver") || says.size === 0;
  // "Tomorrow evening pls" is no yes to Monday morning. If the AI has missed the day, the rules have not.
  const missedTheDay = wants && !ai.day && (!ai.slot || ai.slot === rules.slot);
  const { day, slot } = missedTheDay ? rules : ai;

  if (agreesToReturn(question, says) && !isCertain(rules, ai)) return rules;
  // "Hold it, but message me the new date": somebody who waits for our answer does not want silence.
  if (says.has("change") || says.has("not_yet")) says.delete("opt_out");

  const address = ai.address && { ...ai.address, pincode: ai.address.pincode ?? rules.address?.pincode ?? null };
  return tidy({
    language: ai.language === "ta" && rules.language !== "hi" ? "ta" : rules.language,
    says: [...says],
    day,
    slot,
    address: address ?? certainly(rules.address),
    unread: [],
  });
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
  return rules.says.includes("return") && ai.says.includes("return") && !rules.says.includes("no") && !ai.hasHiddenWords;
}

/**
 * What we keep of the rules' address when the AI has found none. A pincode is easy to recognise, and with a
 * house number beside it, it is an address. A line without them may be a sentence. The customer confirms it anyway.
 */
function certainly(address: Reading["address"]): Reading["address"] {
  if (!address?.pincode) return null;
  return /\d/.test(address.line1 ?? "") ? address : { ...address, line1: null, landmark: null };
}
