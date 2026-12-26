import { takeOutNotThisWay, withoutPoliteNot, withoutWhyNot } from "./nots";
import type { DayRef, Say, Time, Times } from "./reading";
import { dropRuledOut, forgetTheCorrected, forgetThePast, GAP, readWhen, type When } from "./when";
import {
  A_BARE_NO,
  ABOUT_SOMETHING_ELSE,
  ABOUT_THE_ADDRESS,
  anyOf,
  ASKING,
  BARE_STOP,
  FIRST_WORDS_OF_A_YES,
  MAY_STAND_NEXT_TO_A_TOPIC,
  MAY_STAND_NEXT_TO_STOP,
  MEANINGS,
  NO_LANDMARK,
  NO_MORE_MESSAGES,
  NOT_NOW,
  NOT_WELCOME,
  pattern,
  plain,
  REST_OF_MEANINGS,
  STILL_WELCOME,
  THE_OLD_ADDRESS,
  TOPICS,
} from "./words";

const FIRST = MEANINGS.map(([say, list]) => [say, pattern(list)] as const);
const REST = REST_OF_MEANINGS.map(([say, list]) => [say, pattern(list)] as const);
const TOPIC = TOPICS.map(([say, list]) => [say, pattern(list)] as const);
const NEXT_TO_A_TOPIC = pattern(MAY_STAND_NEXT_TO_A_TOPIC);
const STOP = pattern(BARE_STOP);
const BARE_NO = pattern(A_BARE_NO);
const A_YES = pattern([...MEANINGS, ...REST_OF_MEANINGS].filter(([say]) => say === "yes" || say === "fine").map(([, list]) => list).join(","));
const ASKS = new RegExp(
  `(?<= )(?:${anyOf(ASKING.words)})(?= )|^ (?:(?:${anyOf(ASKING.before)}) )*(?:${anyOf(ASKING.first)}) | (?:${anyOf(ASKING.last)}) $`,
  "u",
);
const ASKS_NOTHING = pattern(ASKING.butNot);
/** "Great, tomorrow morning". But "great service" is no yes, and often no praise either. */
const OK_FIRST = new RegExp(`^ (?:${anyOf(FIRST_WORDS_OF_A_YES)}) (?!(?:service|job|work|company) )`, "u");
const NEXT_TO_STOP = pattern(MAY_STAND_NEXT_TO_STOP);
const STOP_IN_OTHER_WORDS = NO_MORE_MESSAGES.map(
  ({ first, between, last }) => new RegExp(` (?:${anyOf(first)}) (?:(?:${anyOf(between)}) ){0,6}(?:${anyOf(last)}) `, "u"),
);
const NAMES_NO_LANDMARK = NO_LANDMARK.phrases.map(({ first, between, last }) => {
  const around = `(?:${anyOf(NO_LANDMARK.around)})`;
  return new RegExp(`(?<= )(?:${around} )?(?:${anyOf(first)}) (?:(?:${anyOf(between)}) ){0,4}(?:${anyOf(last)})(?: ${around})?(?= )`, "gu");
});
const TO_THE_OLD_ADDRESS = (() => {
  const { old, address, known, wish, isFine, between } = THE_OLD_ADDRESS;
  const it = `(?:${anyOf(old)}) (?:${anyOf(address)})`;
  const small = `(?:(?:${anyOf(between)}) )`;
  const wishFirst = `(?:${anyOf(wish)}) ${small}{0,6}(?:${it}|${anyOf(known)})`;
  return new RegExp(`(?<= )(?:${wishFirst}|${it} ${small}{0,5}(?:${anyOf(`${wish}, ${isFine}`)}))(?= )`, "gu");
})();
const NOT_THERE = pattern(THE_OLD_ADDRESS.butNot);
/** But "no need to send it there" and "no one lives there" are no answers. */
const NO_IN_FRONT = new RegExp(`^ (?:${anyOf(THE_OLD_ADDRESS.noInFront)}) (?!(?:need|one|longer|more) )`, "u");
const SOMETHING_ELSE = pattern(ABOUT_SOMETHING_ELSE);
const NOW = { message: pattern(NOT_NOW.message), not: pattern(NOT_NOW.not), time: pattern(NOT_NOW.time), forGood: pattern(NOT_NOW.forGood) };
const WELCOME = STILL_WELCOME.map(({ enough, welcome }) => ({ enough: pattern(enough), welcome: pattern(welcome) }));
const UNWELCOME = pattern(NOT_WELCOME);
const WILL_TELL_US = pattern(MEANINGS.find(([say]) => say === "not_yet")![1]);
const THE_ADDRESS = (() => {
  const { address, between, isRight, putItRight, isWrong, not } = ABOUT_THE_ADDRESS;
  return new RegExp(
    `(?<= )(?:${anyOf(address)}) (?:(?:${anyOf(between)}) ){0,8}?(?:(?<notBefore>${anyOf(not)}) (?:(?:at all|the|a) )*)?` +
      `(?:(?<fix>(?:${anyOf(isRight)}) (?:${anyOf(putItRight)}))|(?<right>${anyOf(isRight)})|(?<wrong>${anyOf(isWrong)}))(?: (?<notAfter>${anyOf(not)}))?(?= )`,
    "gu",
  );
})();

export interface Meaning {
  says: Set<Say>;
  /** "Ok", "theek hai": a yes when it stands alone, but next to a day only "that day suits me". */
  softYes: boolean;
  /** "Ok, tomorrow morning". Not "is tomorrow morning ok?". */
  beginsWithOk: boolean;
  day: DayRef | null;
  slot: When["slot"];
  unread: string[];
  times: Times;
}

/**
 * What the words mean, without the address.
 *
 * It takes out every phrase it knows, in order, and returns what is left as `unread`. That way we
 * know when we have NOT understood everything: "yes" and "yes, but call my brother" are not the same.
 */
export function findMeaning(message: string, names: string[] = []): Meaning {
  const text = withoutWhyNot(message);
  const heard = new Set<string>();
  const all = clausesOf(text);
  const isOneQuestion = all.length === 1 && /[?？]\s*$/.test(text);
  // "Don't message me before 6" is no STOP, but we cannot do much with it either. So it counts as unread.
  const setAside = all.filter((clause) => isOnlyNotNow(clause) || isOnlyNotThat(clause, all));
  const clauses = all
    .filter((clause) => !setAside.includes(clause))
    .map((clause) => forgetThePast(withoutNames(clause, names)))
    .map((clause) => takeOutNoLandmark(clause, (say) => heard.add(say)))
    .map((clause) => takeOutTheOldAddress(clause, (say) => heard.add(say)))
    .map((clause) => takeOutNotThisWay(clause, (say) => heard.add(say)))
    // "Is my address right?" asks, and "my address is right" answers.
    .map((clause) => takeOutTheAddress(clause, (say) => heard.add(say === "address_ok" && (isQuestion(clause) || isOneQuestion) ? "question" : say)))
    // "I will tell you tomorrow": that is the day of their answer, not of the delivery.
    .map((clause) => (clause.search(WILL_TELL_US) >= 0 ? readWhen(clause).text : clause));
  /** "Theek karo": put it right, or go ahead? Such words count as not understood. */
  const unsure: string[] = [];
  const takeOut = (left: string, lists: typeof FIRST | typeof REST) =>
    lists.reduce(
      (before, [say, phrases]) =>
        before.replace(phrases, (words) => {
          if (say === "unsure") unsure.push(words);
          else heard.add(say);
          return GAP;
        }),
      left,
    );

  const wanted = forgetTheCorrected(clauses).map(dropRuledOut);
  const refused = wanted.flatMap((clause) => clause.refused);
  const parts = answerOnly(wanted.map(({ text }) => text)).map((clause) => takeOut(clause, FIRST));
  const { text: afterWhen, days, slots, ...when } = readWhen(parts.join("|"));
  const left = takeOut(afterWhen, REST);
  const times: Times = { days, slots, refused };
  const { slot, ...chosen } = days.length > 1 || slots.length > 1 ? clearest(parts, left, when) : when;
  // "Not on Monday morning, come in the evening": on the same Monday, then.
  const day = chosen.day ?? (slot ? (refused.find((time) => time.day && time.slot)?.day ?? null) : null);

  // STOP counts more than anything else in the message.
  if (heard.has("opt_out") || clauses.some(isBareStop) || clauses.some(isStopInOtherWords)) {
    return { says: new Set(["opt_out"]), softYes: false, beginsWithOk: false, day: null, slot: null, unread: [], times };
  }
  if (heard.delete("cash") && !heard.has("pay_online")) heard.add("pay_cash");
  // "Kal nahi", and no other day: a no to the day we asked about.
  if (refused.length > 0 && !day && !slot && !heard.has("no_cash")) heard.add("no");

  let unread = [left, ...setAside, ...unsure].join(" ").split(/[ |·]+/).filter(Boolean);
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
  const asks = asksBack(text, clauses, { heard, isAllRead: unread.length === 0 && !day && !slot });
  const agrees = ["yes", "fine"].filter((say) => heard.has(say));
  if (asks && agrees.length > 0) {
    for (const say of agrees) heard.delete(say);
    if (!day && !slot) heard.add("question");
  }
  return {
    says: new Set([...heard].filter((say): say is Say => say !== "ignore" && say !== "fine")),
    softYes: heard.has("fine"),
    beginsWithOk: OK_FIRST.test(all[0] ?? "") && unsure.length === 0 && !/[?？]/.test(text),
    day,
    slot,
    unread,
    times,
  };
}

/** "In the morning I leave for work, so evening": the part that we understand to the last word is the wish. */
function clearest(parts: string[], left: string, all: Time): Time {
  const rests = left.split("|");
  const isClear = (_: string, i: number) => rests[i]!.replaceAll(GAP, "").trim() === "";
  const { day, slot } = readWhen(parts.filter(isClear).join("|"));
  return day || slot ? { day: day ?? all.day, slot: slot ?? (day ? null : all.slot) } : all;
}

/** "வேண்டாம், புதன்கிழமை மாலை": alone it means "I don't want it", but with a day beside it only "no, not then". */
function answerOnly(clauses: string[]): string[] {
  const namesATime = (clause: string) => {
    const { days, slots } = readWhen(clause);
    return days.length > 0 || slots.length > 0;
  };
  const isBareNo = (clause: string) => clause.search(BARE_NO) >= 0 && clause.replace(BARE_NO, GAP).replaceAll(GAP, "").trim() === "";
  return clauses.some(isBareNo) && clauses.some(namesATime) ? clauses.map((clause) => (isBareNo(clause) ? " no " : clause)) : clauses;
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

const isQuestion = (clause: string) => ASKS.test(clause.replace(ASKS_NOTHING, GAP));

/**
 * "Yes?", "how do I confirm", "theek hai kya": they ask, they do not agree. "Yes, can you call before you come?" does:
 * its yes stands in a part of its own.
 */
function asksBack(text: string, clauses: string[], { heard, isAllRead }: { heard: Set<string>; isAllRead: boolean }): boolean {
  const saysNothingBut = (says: string[]) => [...heard].every((say) => says.includes(say));
  if (isAllRead && saysNothingBut(["yes", "fine", "thanks", "ignore"]) && /[?？]\s*$/.test(text)) return true;
  const agreeing = clauses.filter((clause) => clause.search(A_YES) >= 0);
  return saysNothingBut(["yes", "fine", "thanks", "ignore", "question", "deliver"]) && agreeing.length > 0 && agreeing.every(isQuestion);
}

/** "There is no landmark here" is no "no" to "shall we come tomorrow?". */
function takeOutNoLandmark(clause: string, hear: (say: Say) => void): string {
  return NAMES_NO_LANDMARK.reduce((left, words) => {
    const without = left.replace(words, GAP);
    if (without !== left) hear("no_landmark");
    return without;
  }, clause);
}

/** "Then deliver to the old address". Word by word it would be a wish, and a complaint that our address is an old one. */
function takeOutTheOldAddress(clause: string, hear: (say: Say) => void): string {
  if (clause.replace(NO_IN_FRONT, " ").search(NOT_THERE) >= 0) return clause;
  const without = clause.replace(TO_THE_OLD_ADDRESS, GAP);
  if (without !== clause) hear("old_address");
  return without;
}

/** Judgements about the address: they are neither a yes nor a no to anything else. */
function takeOutTheAddress(clause: string, hear: (say: Say) => void): string {
  return clause.replace(THE_ADDRESS, (...match) => {
    const { right, notBefore, notAfter } = match.at(-1) as Record<string, string | undefined>;
    const isNegated = Boolean(notBefore) !== Boolean(notAfter);
    hear(Boolean(right) !== isNegated ? "address_ok" : "address_wrong");
    return GAP;
  });
}

/** "Gyarah baje", "साढ़े चार बजे", "பத்து மணி", "after five": the clock rules want digits. */
const HOURS = new Map(
  [
    "one ek dedh एक डेढ़ डेढ ஒரு ஒன்னு oru onnu",
    "two do dhai दो ढाई ரெண்டு இரண்டு rendu",
    "three teen तीन மூணு மூன்று moonu",
    "four char chaar चार நாலு நான்கு naalu",
    "five paanch panch पांच पाँच அஞ்சு ஐந்து anju",
    "six chhe chhah छह छः छे ஆறு aaru",
    "seven saat सात ஏழு ezhu",
    "eight aath आठ எட்டு ettu",
    "nine nau नौ ஒன்பது ஒம்பது ombadhu",
    "ten das dus दस பத்து pathu",
    "eleven gyarah gyara ग्यारह பதினொன்று பதினோரு பதினொரு padhinoru",
    "twelve barah baarah बारह பன்னிரண்டு பன்னிரெண்டு பன்னெண்டு pannendu",
  ].flatMap((words, i) => words.split(" ").map((word) => [word, i + 1] as const)),
);
const HOUR = [...HOURS.keys()].join("|");
const ENGLISH_HOUR = "two|three|four|five|six|seven|eight|nine|ten|eleven|twelve";
const HOUR_BEFORE_BAJE = new RegExp(
  `(?<![\\p{L}\\p{M}])(?:(?:saadhe|sadhe|sava|साढ़े|साढे|सवा)\\s+)?(${HOUR})(?=\\s*(?:(?:baje|bje|बजे|mani|manikku|o['’]?\\s?clock|am|pm)(?![\\p{L}\\p{M}])|மணி)(?!\\s+(?:நேர|neram)))`,
  "giu",
);
const HOUR_AFTER_AT = new RegExp(
  `(?<=\\b(?:at|after|around|before|by|till|until|between|from)\\s+)(${ENGLISH_HOUR})(?:(\\s+(?:and|to|till)\\s+)(${ENGLISH_HOUR}))?\\b(?!\\s+(?:\\w+\\s+)?(?:days?|weeks?|months?|hours?|hrs?|mins?|minutes?|attempts?|times?|people|persons?|of|more|calls?)\\b)`,
  "gi",
);
const hour = (word = "") => String(HOURS.get(word.toLowerCase()) ?? word);

/** One plain string per part of a sentence. "Nahi, chahiye" must not become "nahi chahiye". */
function clausesOf(text: string): string[] {
  return text
    .replace(HOUR_BEFORE_BAJE, (_, word: string) => hour(word))
    .replace(HOUR_AFTER_AT, (_, from: string, to = "", until = "") => `${hour(from)}${to}${until && hour(until)}`)
    .replace(/\b([ap])\.\s?m\b\.?/gi, "$1m") // p.m.
    .replace(/(?<=[a-z] )h(?![\w.\-/]|\s*(?:no\b|\d))/g, "hai") // "theek h", but not "h no 78"
    .replace(/\bb4\b/gi, "before")
    .replace(/(?<!\d)(\d+)\s?%/g, (_, number: string) => (number === "100" ? "100 percent" : "percent"))
    .replace(/(?:(?:₹|\brs\.?|\binr)\s?)?\b\d+\s?(?:₹|rs\.?|rupees|rupaye|\/-)?\s?off\b/gi, "percent off") // "₹200 off"
    .replace(/(\d{1,2}):\d{2}/g, "$1") // 5:30 pm
    .replace(/(?<![\d/])(?!24\/7)(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?(?![\d/])/g, "$1 month$2") // 28/12
    // "28-12" is a date, and "10-12" a time.
    .replace(/(?<![\d-])(\d{1,2})\s?[-–]\s?(\d{1,2})(?:-\d{2,4})?(?![\d-])/g, (_, a: string, b: string) => `${a} ${Number(a) > 12 ? "month" : "to "}${b}`)
    .replace(/\b(my|mera|mere|apna|apne|house|flat|door|phone|mobile) no\b\.?/gi, "$1 number")
    .replace(/\btom(?= (?:morning|mrng|mrning|morng|noon|afternoon|aftn|evening|evng|eve|night|by|at|after|before|around|pls|plz|please|only|itself)\b)/gi, "tomorrow")
    .replace(/(?<=\b(?:come|deliver|deliver it|send it|by|on|for|till) )tom\b/gi, "tomorrow")
    .replace(/\b(this|is|iss) no\b\.?(?= (?:pe|par|ko|se|ka|ke|as|off|from|on|out)\b)/gi, "$1 number")
    .split(/(?<=[?？])|[,.;:!।\n()…]+|\s[-–]\s/)
    .map((part) => withoutPoliteNot(plain(part), /[?？]$/.test(part)))
    // "Thanks ji", "hello ji": after another word it is only polite. Alone or in front it is a yes: "ji", "ji bhej do".
    .map((clause) => clause.replace(/(?<=\S) (?:ji|jee|जी)(?= )/gu, ""))
    // "Bhej do na", "theek hai na yaar": at the end it only asks nicely. In "na", "mat aana" and "haan ya na" it is a no.
    .map((clause) => clause.replace(/(?<=\S)(?<! (?:na|ya|या)) (?:na|naa|ना)(?=(?: (?:please|pls|plz|yaar|yar|bhai|bhaiya|sir|प्लीज|यार|भाई|सर))* $)/u, ""))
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
