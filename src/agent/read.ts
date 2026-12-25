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
  const has = (...any: Say[]) => any.some((say) => says.has(say));

  // Off topic: "today" in "who won the match today?" is not a wish for a delivery today.
  const offTopic = has("off_topic") && !slot && !address && !has("deliver", "return", "pay_online", "pay_cash");
  says.delete(offTopic ? "question" : "off_topic");
  const when = offTopic ? { day: null, slot: null } : { day, slot };
  const hasDetails = Boolean(when.day || when.slot || address);

  // "I want" is part of many wishes. Only without another one does it mean "I want the parcel".
  if (has("return", "discount", "pay_online", "human", "received")) says.delete("deliver");
  if (has("pay_online")) says.delete("no_cash");
  // "When will it come?" and "Why did nobody come?" are questions, not a yes or a no.
  if (has("question") && !hasDetails) for (const say of ["deliver", "no"] as const) says.delete(say);
  if (address) says.delete("address_wrong");
  // "Yes, but in the evening": now we know what to change.
  if (hasDetails || has("pay_online", "address_wrong", "return")) says.delete("change");
  // "Ok" or "kar do" is a yes on its own. In "cancel kar do" or "tomorrow is ok" it is not.
  if (softYes && !hasDetails && [...says].every((say) => say === "thanks")) says.add("yes");
  if (has("yes") && has("no")) {
    says.delete("yes");
    says.delete("no");
  }

  return { language: detectLanguage(text), says: [...says].sort(), ...when, address, unread };
}
