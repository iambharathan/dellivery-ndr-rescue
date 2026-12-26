import { detectLanguage } from "./language";
import { findMeaning } from "./meaning";
import { readAddress, saysThereIsNone, wrongPartIn } from "./read-address";
import type { Reading, Say } from "./reading";
import type { AddressPart } from "./state";

/**
 * Turns one customer message into a `Reading`, with rules only: no AI, no network, no cost.
 *
 * It must be honest about its limits. `unread` holds the words it could not place, and a message with
 * unread words is never taken for a plain "yes".
 */
export function read(
  text: string,
  {
    asked = null,
    names = [],
  }: {
    /** The part of the address we asked for last. */
    asked?: AddressPart | null;
    /** The brand, the product and the customer's name. They are not requests, even if they look like one. */
    names?: string[];
  } = {},
): Reading {
  const whole = findMeaning(text, names);
  const isBack = whole.says.has("old_address");
  // "Purana address use karo": what follows the word "address" is no address this time.
  const { address, rest } = isBack && whole.unread.length === 0 ? { address: null, rest: text } : readAddress(text, asked);
  const heard = hear(rest, names, { address, language: detectLanguage(text) });
  // "Deliver to the old address, near City Mall": as an introduction to an address, such words are not in the rest.
  if (isBack) heard.says = including(heard.says, "old_address");
  const wrong = address || isBack ? undefined : wrongPartIn(text);
  const reading = { ...heard, ...(wrong && { wrong }) };
  const isRead = reading.says.some((say) => ["no_landmark", "old_address", "address_ok", "address_wrong"].includes(say));
  const mayBeNone = asked === "landmark" || asked === "number";
  if (mayBeNone && !address && !isRead && saysThereIsNone(text)) return { ...reading, says: including(reading.says, "no") };
  return endsWithYes(text, names) ? { ...reading, says: including(reading.says, "yes"), unread: [], endsWithYes: true } : reading;
}

function hear(text: string, names: string[], known: Pick<Reading, "address" | "language"> = { address: null, language: null }): Reading {
  const { says, softYes, beginsWithOk, ...heard } = findMeaning(text, names);
  return tidy({ ...known, ...heard, says: [...says] }, { softYes, beginsWithOk });
}

/**
 * "How long will it take? Yes, send it back": they ask us something, and then they answer our question. The words
 * of theirs that we do not know are part of what they ask, so they do not make the yes less clear.
 */
function endsWithYes(text: string, names: string[]): boolean {
  const [, question = "", answer = ""] = text.match(/^(.*[?？])([^?？]*[\p{L}\p{N}][^?？]*)$/su) ?? [];
  if (!answer) return false;
  const { says, unread } = hear(answer, names);
  return says.includes("yes") && unread.length === 0 && !hear(question, names).says.includes("no");
}

const including = (says: Say[], say: Say) => [...new Set([...says, say])].sort();

/**
 * Settles what belongs together and what contradicts itself. Both readers need it: these rules, and
 * the AI for the messages that the rules cannot read.
 */
export function tidy(heard: Reading, { softYes = false, beginsWithOk = false } = {}): Reading {
  const { address } = heard;
  let { unread } = heard;
  const says = new Set(heard.says);
  const has = (...any: Say[]) => any.some((say) => says.has(say));

  // Off topic: "today" in "who won the match today?" is not a wish for a delivery today.
  const offTopic = has("off_topic") && !heard.slot && !address && !has("deliver", "return", "pay_online", "pay_cash");
  says.delete(offTopic ? "question" : "off_topic");
  // "I will tell you later": later is when they answer, and not a day we could book.
  const day = offTopic || (has("not_yet") && heard.day?.kind === "later") ? null : heard.day;
  const slot = offTopic ? null : heard.slot;
  const hasDetails = Boolean(day || slot || address);

  // "I want" is part of many wishes. Only without another one does it mean "I want the parcel".
  if (has("return", "discount", "pay_online", "human", "received")) says.delete("deliver");
  // "I have already paid online": over is over, and no wish.
  if (has("has_paid")) for (const say of ["pay_online", "pay_cash", "no_cash"] as const) says.delete(say);
  if (has("pay_online")) says.delete("no_cash");
  // "When will it come?" and "Why did nobody come?" are questions, not a yes or a no.
  if (has("question") && !hasDetails) for (const say of ["deliver", "no"] as const) says.delete(say);
  // "Wrong number, it is 45": they mean the number of the house. "Mil gaya. Flat 302 ...": they have found the address.
  if (address) for (const say of ["address_wrong", "wrong_number", "received"] as const) says.delete(say);
  // "The new address is wrong, deliver to the old one": they have decided, and there is nothing left to correct.
  if (has("old_address")) for (const say of ["address_ok", "address_wrong", "change"] as const) says.delete(say);
  // "No? Then give me a discount": the no is part of the bargaining.
  if (has("discount")) says.delete("no");
  // "Yes, but in the evening": now we know what to change.
  if (hasDetails || has("pay_online", "address_wrong", "return")) says.delete("change");
  // "Ok" or "kar do" is a yes on its own. In "cancel kar do" or "tomorrow is ok" it is not.
  if (softYes && !hasDetails && [...says].every((say) => say === "thanks")) says.add("yes");
  // "Ok, tomorrow morning": also one, if that is what we have offered. `decide` compares the two.
  if (beginsWithOk && [...says].every((say) => ["thanks", "deliver"].includes(say))) says.add("yes");
  if (has("yes") && has("no")) {
    says.delete("yes");
    // "Yes, the address is right, but not at that time": the yes was for the address, and the no stands.
    if (!has("address_ok")) {
      // Otherwise we do not know what they mean. So nothing else in the message may count as a yes either.
      says.delete("no");
      unread = [...unread, "yes", "no"];
    }
  }
  return { ...heard, says: [...says].sort(), day, slot, unread };
}
