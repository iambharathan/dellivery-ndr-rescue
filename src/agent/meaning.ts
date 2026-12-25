import type { DayRef, Say } from "./reading";
import { dropRuledOut, forgetThePast, GAP, readWhen, type When } from "./when";
import { BARE_STOP, MAY_STAND_NEXT_TO_STOP, MEANINGS, pattern, plain, REST_OF_MEANINGS } from "./words";

const FIRST = MEANINGS.map(([say, list]) => [say, pattern(list)] as const);
const REST = REST_OF_MEANINGS.map(([say, list]) => [say, pattern(list)] as const);
const STOP = pattern(BARE_STOP);
const NEXT_TO_STOP = pattern(MAY_STAND_NEXT_TO_STOP);

export interface Meaning {
  says: Set<Say>;
  /** "Ok", "theek hai": a yes when it stands alone, but next to a day only "that day suits me". */
  softYes: boolean;
  day: DayRef | null;
  slot: When["slot"];
  unread: string[];
}

/**
 * What the words mean, without the address.
 *
 * It takes out every phrase it knows, in order, and returns what is left as `unread`. That way we
 * know when we have NOT understood everything: "yes" and "yes, but call my brother" are not the same.
 */
export function findMeaning(text: string, names: string[] = []): Meaning {
  const clauses = clausesOf(text).map((clause) => forgetThePast(withoutNames(clause, names)));
  const heard = new Set<string>();
  const takeOut = (left: string, lists: typeof FIRST | typeof REST) =>
    lists.reduce((before, [say, phrases]) => {
      const after = before.replace(phrases, GAP);
      if (after !== before) heard.add(say);
      return after;
    }, left);

  const wanted = clauses.map(dropRuledOut);
  const { day, slot, text: afterWhen } = readWhen(wanted.map((clause) => takeOut(clause, FIRST)).join("|"));
  const left = takeOut(afterWhen, REST);

  // STOP counts more than anything else in the message.
  if (heard.has("opt_out") || clauses.some(isBareStop)) {
    return { says: new Set(["opt_out"]), softYes: false, day: null, slot: null, unread: [] };
  }
  // "Kal nahi", and no other day: a no to the day we asked about.
  if (wanted.join() !== clauses.join() && !day && !slot) heard.add("no");

  return {
    says: new Set([...heard].filter((say): say is Say => say !== "ignore" && say !== "fine")),
    softYes: heard.has("fine"),
    day,
    slot,
    unread: left.split(/[ |·]+/).filter(Boolean),
  };
}

/** One plain string per part of a sentence. "Nahi, chahiye" must not become "nahi chahiye". */
function clausesOf(text: string): string[] {
  return text
    .replace(/\b([ap])\.\s?m\b\.?/gi, "$1m") // p.m.
    .replace(/(\d{1,2}):\d{2}/g, "$1") // 5:30 pm
    .replace(/(?<![\d/])(?!24\/7)(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?(?![\d/])/g, "$1 month$2") // 28/12
    .split(/[,.;:!?।\n()…]+|\s[-–]\s/)
    .map(plain)
    .filter((clause) => clause.trim() !== "");
}

function withoutNames(clause: string, names: string[]): string {
  return names.reduce((left, name) => left.replaceAll(plain(name), ` ${GAP} `), clause);
}

/** "STOP", "please stop now". But not "stop the delivery", and not "stop wasting my time". */
function isBareStop(clause: string): boolean {
  const left = clause.replace(STOP, GAP);
  return left !== clause && left.replace(NEXT_TO_STOP, GAP).replaceAll(GAP, "").trim() === "";
}
