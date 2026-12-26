import type { DayRef, Say } from "./reading";
import { dropRuledOut, forgetThePast, GAP, readWhen, type When } from "./when";
import {
  ABOUT_SOMETHING_ELSE,
  ABOUT_THE_ADDRESS,
  anyOf,
  BARE_STOP,
  MAY_STAND_NEXT_TO_A_TOPIC,
  MAY_STAND_NEXT_TO_STOP,
  MEANINGS,
  NO_MORE_MESSAGES,
  NOT_NOW,
  NOT_WELCOME,
  pattern,
  plain,
  REST_OF_MEANINGS,
  STILL_WELCOME,
  TOPICS,
} from "./words";

const FIRST = MEANINGS.map(([say, list]) => [say, pattern(list)] as const);
const REST = REST_OF_MEANINGS.map(([say, list]) => [say, pattern(list)] as const);
const TOPIC = TOPICS.map(([say, list]) => [say, pattern(list)] as const);
const NEXT_TO_A_TOPIC = pattern(MAY_STAND_NEXT_TO_A_TOPIC);
const STOP = pattern(BARE_STOP);
const NEXT_TO_STOP = pattern(MAY_STAND_NEXT_TO_STOP);
const STOP_IN_OTHER_WORDS = NO_MORE_MESSAGES.map(
  ({ first, between, last }) => new RegExp(` (?:${anyOf(first)}) (?:(?:${anyOf(between)}) ){0,6}(?:${anyOf(last)}) `, "u"),
);
const SOMETHING_ELSE = pattern(ABOUT_SOMETHING_ELSE);
const NOW = { message: pattern(NOT_NOW.message), not: pattern(NOT_NOW.not), time: pattern(NOT_NOW.time), forGood: pattern(NOT_NOW.forGood) };
const WELCOME = STILL_WELCOME.map(({ enough, welcome }) => ({ enough: pattern(enough), welcome: pattern(welcome) }));
const UNWELCOME = pattern(NOT_WELCOME);
const WILL_TELL_US = pattern(MEANINGS.find(([say]) => say === "not_yet")![1]);
const THE_ADDRESS = (() => {
  const { address, between, isRight, isWrong, not } = ABOUT_THE_ADDRESS;
  return new RegExp(
    `(?<= )(?:${anyOf(address)}) (?:(?:${anyOf(between)}) ){0,8}?(?:(?<notBefore>${anyOf(not)}) (?:(?:at all|the|a) )*)?` +
      `(?:(?<right>${anyOf(isRight)})|(?<wrong>${anyOf(isWrong)}))(?: (?<notAfter>${anyOf(not)}))?(?= )`,
    "gu",
  );
})();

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
  const heard = new Set<string>();
  const all = clausesOf(text);
  // "Don't message me before 6" is no STOP, but we cannot do much with it either. So it counts as unread.
  const setAside = all.filter((clause) => isOnlyNotNow(clause) || isOnlyNotThat(clause, all));
  const clauses = all
    .filter((clause) => !setAside.includes(clause))
    .map((clause) => forgetThePast(withoutNames(clause, names)))
    .map((clause) => takeOutTheAddress(clause, (say) => heard.add(say)))
    // "I will tell you tomorrow": that is the day of their answer, not of the delivery.
    .map((clause) => (clause.search(WILL_TELL_US) >= 0 ? readWhen(clause).text : clause));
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
  if (heard.has("opt_out") || clauses.some(isBareStop) || clauses.some(isStopInOtherWords)) {
    return { says: new Set(["opt_out"]), softYes: false, day: null, slot: null, unread: [] };
  }
  // "Kal nahi", and no other day: a no to the day we asked about.
  if (wanted.join() !== clauses.join() && !day && !slot) heard.add("no");

  let unread = [left, ...setAside].join(" ").split(/[ |·]+/).filter(Boolean);
  // "Call me please", and nothing else. "Call me before you come" says more than that, and is for the courier.
  const isOnlyCall = unread.length > 0 && unread.every((word) => CALL.test(word)) && !day && !slot;
  if (isOnlyCall && [...heard].every((say) => ["thanks", "ignore"].includes(say)) && !PAST_CALL.test(text)) {
    heard.add("human");
    unread = [];
  }
  const topic = day || slot ? null : topicOf(clauses.join(" "), { left: [left, ...setAside].join(" "), heard });
  if (topic) {
    for (const say of ["change", "deliver"]) heard.delete(say);
    heard.add(topic);
    unread = [];
  }
  // "Yes?", "theek hai kya?": they ask, they do not agree. "Yes, can you call before you come?" does.
  const onlyYes = [...heard].every((say) => ["yes", "fine", "thanks", "ignore"].includes(say));
  if (onlyYes && !day && !slot && unread.length === 0 && ASKS_BACK.test(text)) {
    for (const say of ["yes", "fine"]) if (heard.delete(say)) heard.add("question");
  }
  return {
    says: new Set([...heard].filter((say): say is Say => say !== "ignore" && say !== "fine")),
    softYes: heard.has("fine"),
    day,
    slot,
    unread,
  };
}

/**
 * What the customer wants to change, when they say no more than that: "the address", "another time", "time change
 * karna hai". `left` holds the words that nothing else has explained.
 */
function topicOf(text: string, { left, heard }: { left: string; heard: Set<string> }): Say | null {
  const isNothing = (rest: string) => rest.replace(/[|·\s]/g, "") === "";
  const withoutTopics = (rest: string) => TOPIC.reduce((before, [, words]) => before.replace(words, GAP), rest);
  const [topic] = TOPIC.find(([, words]) => text.search(words) >= 0) ?? [];
  if (!topic) return null;
  if (isNothing(withoutTopics(text).replace(NEXT_TO_A_TOPIC, GAP))) return topic;
  const saysMore = [...heard].some((say) => !["change", "deliver", "thanks", "ignore"].includes(say));
  return heard.has("change") && !saysMore && isNothing(withoutTopics(left)) ? topic : null;
}

const CALL = /^(?:call|callback|phone|ring|कॉल|फोन|फ़ोन|கால்|போன்|ஃபோன்)$/u;
/** "Did you call me?", "I got a call": about a call in the past, and no wish for one. */
const PAST_CALL = /\b(?:did|any|got|gets?|received|missed)\b/i;

const ASKS_BACK = /[?？]\s*$|(?<![\p{L}\p{M}])(?:kya|kyaa|क्या)(?![\p{L}\p{M}])/iu;

/** Judgements about the address: they are neither a yes nor a no to anything else. */
function takeOutTheAddress(clause: string, hear: (say: Say) => void): string {
  return clause.replace(THE_ADDRESS, (...match) => {
    const { right, notBefore, notAfter } = match.at(-1) as Record<string, string | undefined>;
    const isNegated = Boolean(notBefore) !== Boolean(notAfter);
    hear(Boolean(right) !== isNegated ? "address_ok" : "address_wrong");
    return GAP;
  });
}

/** One plain string per part of a sentence. "Nahi, chahiye" must not become "nahi chahiye". */
function clausesOf(text: string): string[] {
  return text
    .replace(/\b([ap])\.\s?m\b\.?/gi, "$1m") // p.m.
    .replace(/(\d{1,2}):\d{2}/g, "$1") // 5:30 pm
    .replace(/(?<![\d/])(?!24\/7)(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?(?![\d/])/g, "$1 month$2") // 28/12
    .replace(/\b(my|mera|mere|apna|apne|house|flat|door|phone|mobile) no\b\.?/gi, "$1 number")
    .replace(/\btom(?= (?:morning|mrng|mrning|morng|noon|afternoon|aftn|evening|evng|eve|night|by|at|after|before|around|pls|plz|please|only|itself)\b)/gi, "tomorrow")
    .replace(/(?<=\b(?:come|deliver|deliver it|send it|by|on|for|till) )tom\b/gi, "tomorrow")
    .replace(/\b(this|is|iss) no\b\.?(?= (?:pe|par|ko|se|ka|ke|as|off|from|on|out)\b)/gi, "$1 number")
    .split(/[,.;:!?।\n()…]+|\s[-–]\s/)
    .map(plain)
    // "Thanks ji", "hello ji": after another word it is only polite. Alone or in front it is a yes: "ji", "ji bhej do".
    .map((clause) => clause.replace(/(?<=\S) (?:ji|jee|जी)(?= )/gu, ""))
    .filter((clause) => clause.trim() !== "");
}

function withoutNames(clause: string, names: string[]): string {
  return names.reduce((left, name) => left.replaceAll(plain(name), ` ${GAP} `), clause);
}

function isOnlyNotNow(clause: string): boolean {
  const has = (words: RegExp) => clause.search(words) >= 0;
  return has(NOW.message) && has(NOW.not) && has(NOW.time) && !has(NOW.forGood);
}

/** "Stop calling me", when they go on with "WhatsApp is fine": they still want to hear from us. */
function isOnlyNotThat(clause: string, all: string[]): boolean {
  const has = (text: string, words: RegExp) => text.search(words) >= 0;
  if (!has(clause, UNWELCOME)) return false;
  // They may go on in the next clause, or without a comma after the "not".
  const goesOn = [clause.split(UNWELCOME).at(-1)!, ...all.filter((other) => other !== clause && !has(other, UNWELCOME))];
  return WELCOME.some(({ enough, welcome }) => has(clause, enough) && goesOn.some((rest) => has(rest, welcome) && !has(rest, enough)));
}

/** "Take me off your WhatsApp list". But not "take this item off my order list". */
function isStopInOtherWords(clause: string): boolean {
  return clause.search(SOMETHING_ELSE) === -1 && STOP_IN_OTHER_WORDS.some((words) => words.test(clause));
}

/** "STOP", "please stop now". But not "stop the delivery", and not "stop wasting my time". */
function isBareStop(clause: string): boolean {
  const left = clause.replace(STOP, GAP);
  return left !== clause && left.replace(NEXT_TO_STOP, GAP).replaceAll(GAP, "").trim() === "";
}
