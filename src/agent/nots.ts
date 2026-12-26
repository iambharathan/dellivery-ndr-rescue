import { A_TIME, GAP } from "./when";
import { anyOf, NOT_THIS_WAY_TO_PAY, POLITE_NOT, YES_WHY_NOT } from "./words";

/**
 * Not every "not" is a no. "Can't you come today?" is a wish, "yes, why not" is a yes, and "I can't do UPI" means cash.
 * These three are settled first, so that all the other rules may trust a "not".
 */

// --- "Yes, why not?" --------------------------------------------------------------------------------

const WHY_NOT = (() => {
  const anyWord = (list: string) => list.split(",").map((words) => words.trim()).join("|");
  return new RegExp(`^(\\s*(?:${anyWord(YES_WHY_NOT.yes)}))[\\s,.!]+(?:${anyWord(YES_WHY_NOT.whyNot)})[\\s?!.]*$`, "iu");
})();

/** Only the yes is left. "Why not?" alone stays: it may be a real question. */
export const withoutWhyNot = (message: string): string => message.replace(WHY_NOT, "$1");

// --- "Can't you come today?" ------------------------------------------------------------------------

const NICELY = (() => {
  const { english, subjects, before, verbs, times, suits, possible, nahi, can, end, tamil } = POLITE_NOT;
  const first = `^ (?:(?:${anyOf(before)}) )*`;
  return {
    english: new RegExp(`${first}(${Object.keys(english).join("|")}) (?=(?:${anyOf(subjects)}) |(?:${anyOf(times)}) (?:${anyOf(suits)}) )`, "u"),
    doYou: new RegExp(`${first}(?:dont (?:you|u)|do (?:you|u) not) (?=(?:${anyOf(verbs)}) )`, "u"),
    youDont: new RegExp(`${first}(?:you|u) (?:dont|do not|cant|cannot|wont) (?=(?:${anyOf(verbs)}) )`, "u"),
    noUpi: new RegExp(`^ no (?=(?:${anyOf(NOT_THIS_WAY_TO_PAY.online)}) )`, "u"),
    // "Can I not pay online?" But "can you not call me" is a real not.
    canI: new RegExp(`${first}(can|could|may) (i|we) not `, "u"),
    noWay: new RegExp(`${first}(?:is|are) there no (?=(?:way|option|chance|possibility) )`, "u"),
    is: /^ (?:is|are) /,
    notPossible: new RegExp(` not (?=(?:${anyOf(possible)}) $)`, "u"),
    // "Kya aaj nahi aa sakte?" asks. "Kya karu, aaj nahi aa sakta" and "kya yaar, nahi chalega" do not.
    kya: /^ (?:kya|क्या) (?!kar[uoe]|करू|करें|yaar |यार )| (?:kya|क्या) $/u,
    nahi: new RegExp(` (?:${anyOf(nahi)}) (?=(?:[^ ]+ ){0,2}(?:${anyOf(can)}) (?:(?:${anyOf(end)}) )*$)`, "u"),
    tamil: new RegExp(` (${Object.keys(tamil).join("|")}) `, "gu"),
  };
})();

/** "Can't you come today?" becomes "can you come today?", and "aaj nahi aa sakte kya?" becomes "aaj aa sakte kya?". */
export function withoutPoliteNot(clause: string, isAsked: boolean): string {
  let left = clause
    .replace(NICELY.english, (_, word: string) => ` ${POLITE_NOT.english[word]} `)
    .replace(NICELY.doYou, " do you ")
    .replace(NICELY.canI, " $1 $2 ")
    .replace(NICELY.noWay, " is there a ")
    .replace(NICELY.tamil, (_, word: string) => ` ${POLITE_NOT.tamil[word]} `);
  // "UPI not possible?" asks, and "UPI not possible" tells.
  if (isAsked) left = left.replace(NICELY.youDont, " do you ").replace(NICELY.noUpi, " ");
  if (isAsked || NICELY.is.test(left)) left = left.replace(NICELY.notPossible, " ");
  if (isAsked || NICELY.kya.test(left)) left = left.replace(NICELY.nahi, " ");
  return left;
}

// --- "I can't do UPI" -------------------------------------------------------------------------------

const NOT_THIS_WAY = (["online", "cash"] as const).map((way) => {
  const { [way]: names, before, after } = NOT_THIS_WAY_TO_PAY;
  const it = `(?:${anyOf(names)})`;
  const small = `(?:(?:${anyOf(before.between)}) )`;
  // English says "not" first. "Not cash on delivery" and "no online payment link yet" are about something else.
  const notInFront =
    `(?:(?:${anyOf(before.had)}) )?(?:${anyOf(before.not)}) ${small}{0,5}${it}(?: (?:${anyOf(before.and)}) ${small}{0,2}${it})*` +
    `(?! (?:on delivery|(?:payment )?link) )(?: (?:${anyOf(before.rest)}))*`;
  const notBehind = `(?:(?:${anyOf(after.mine)}) ){0,3}${it} (?:(?:${anyOf(after.between)}) ){0,5}(?:${anyOf(after.not)})(?! (?:${anyOf(after.butNot)}) )(?: (?:${anyOf(after.rest)}))*`;
  return { way, words: new RegExp(`(?<= )(?:${notInFront}|${notBehind})(?= )`, "gu") };
});
const A_TIME_BEFORE = new RegExp(` ${A_TIME} (?:(?:i|we) )?$`, "u");
const A_TIME_AFTER = new RegExp(`^ (?:(?:for|on|by|till|until|right|just|this) )?${A_TIME} `, "u");
const TODAY_AFTER = /^ (?:today|aaj|आज|இன்னைக்கு|இன்னிக்கு|இன்று|innaikku|inaiku) /u;

/**
 * "I can't do UPI" means cash, if they do not name another way as well. "I never keep cash" means that they have none.
 *
 * "I have no cash today" and "aaj cash nahi hai" also say "not today". So a "not" stays beside the day, for the date
 * rules. But "cash nahi hai kal aana" is no cash now, and "come tomorrow".
 */
export function takeOutNotThisWay(clause: string, hear: (say: "cash" | "no_cash") => void): string {
  return NOT_THIS_WAY.reduce(
    (left, { way, words }) =>
      left.replace(words, (phrase: string, ...rest: (string | number)[]) => {
        const [at, whole] = rest.slice(-2) as [number, string];
        const [before, after] = [whole.slice(0, at), whole.slice(at + phrase.length)];
        hear(way === "online" ? "cash" : "no_cash");
        if (A_TIME_BEFORE.test(before)) return "nahi";
        const isEnglish = !/(?:nahi|nhi|नह|இல்ல|illa)/u.test(phrase);
        return A_TIME_AFTER.test(after) && (isEnglish || TODAY_AFTER.test(after)) ? "not" : GAP;
      }),
    clause,
  );
}
