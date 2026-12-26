import { detectLanguage } from "./language";
import { findMeaning } from "./meaning";
import { readAddress, type AddressQuestion } from "./read-address";
import type { Reading, Say } from "./reading";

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
    asked?: AddressQuestion | null;
    /** The brand, the product and the customer's name. They are not requests, even if they look like one. */
    names?: string[];
  } = {},
): Reading {
  const { address, rest } = readAddress(text, asked);
  const { says, softYes, day, slot, unread } = findMeaning(rest, names);
  return tidy({ language: detectLanguage(text), says: [...says], day, slot, address, unread }, { softYes });
}

/**
 * Settles what belongs together and what contradicts itself. Both readers need it: these rules, and
 * the AI for the messages that the rules cannot read.
 */
export function tidy(heard: Reading, { softYes = false } = {}): Reading {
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
  if (has("pay_online")) says.delete("no_cash");
  // "When will it come?" and "Why did nobody come?" are questions, not a yes or a no.
  if (has("question") && !hasDetails) for (const say of ["deliver", "no"] as const) says.delete(say);
  // "Wrong number, it is 45": they mean the number of the house.
  if (address) for (const say of ["address_wrong", "wrong_number"] as const) says.delete(say);
  // "Yes, but in the evening": now we know what to change.
  if (hasDetails || has("pay_online", "address_wrong", "return")) says.delete("change");
  // "Ok" or "kar do" is a yes on its own. In "cancel kar do" or "tomorrow is ok" it is not.
  if (softYes && !hasDetails && [...says].every((say) => say === "thanks")) says.add("yes");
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
