import type { Slot } from "@/tms/types";
import type { DayRef } from "./reading";
import { pattern } from "./words";

/**
 * Finds the day and the part of the day in a message, in four languages.
 * It works on plain text (see `plain` in words.ts) and takes out the words it has understood.
 */

/** Stands where words were taken out, so that the words around it do not become neighbours. */
export const GAP = "·";

/** What the customer rules out: "not tomorrow", "kal nahi", "நாளை வேண்டாம்". */
const NOT_BEFORE = "(?:not|dont|do not|no|cant|cannot|wont) (?:(?:come|deliver|send|it|on|in|by|the|be|home) ){0,4}";
const NOT_AFTER =
  " (?:(?:is|will|ko|ke|par|pe|mein|को|के|पर|में) ){0,2}" +
  "(?:not possible|not ok|not okay|not fine|not good|not|wont work|doesnt work|no|cant|nahi|nahin|nhi|mat" +
  "|नहीं|नही|मत|வர வேண்டாம்|வேண்டாம்|வேணாம்|இல்லை|முடியாது)";

interface Words {
  words: RegExp;
  ruledOut: RegExp;
}

function listen(list: string): Words {
  const words = pattern(list);
  const phrases = words.source.slice("(?<= )".length, -"(?= )".length);
  return {
    words,
    ruledOut: new RegExp(`(?<= )(?:${NOT_BEFORE}${phrases}|${phrases}${NOT_AFTER})(?= )`, "gu"),
  };
}

const SLOT_WORDS: [Slot | "any", Words][] = [
  [
    "any",
    listen(`any time, anytime, any slot, whenever, all day, whole day, full day, entire day, kabhi bhi, kabhi bhee, pura din,
      poora din, din bhar, कभी भी, पूरा दिन, दिन भर, எப்போது வேண்டுமானாலும், எப்போ வேணும்னாலும், எப்போ வேணாலும், எப்ப வேணாலும்,
      நாள் முழுவதும்`),
  ],
  [
    "morning",
    listen(`morning*, subah*, subha*, suba, savere*, sawere*, सुबह*, सवेरे*, காலை, காலையில்*, காலையிலே*, காலைல*,
      kaalai*, kaalaila*, kalaila*`),
  ],
  [
    "afternoon",
    listen(`afternoon*, noon, lunch time, lunchtime, dopahar*, dopehar*, dopeher*, dophar*, dupahar*, dopher*,
      दोपहर*, दुपहर*, மதியம்*, மதியத்தில்*, மத்தியானம்*, பிற்பகல்*, madhiyam*, mathiyam*`),
  ],
  [
    "evening",
    listen(`evening*, eve, night*, after office, after work, shaam*, sham, saam*, raat*, शाम*, सायं*, रात*,
      மாலை, மாலையில்*, மாலைல*, சாயங்கால*, சாயந்திரம்*, இரவு*, ராத்திரி*, maalai*, maalaila*`),
  ],
];

const DAY_WORDS: [DayRef, Words][] = [
  [
    { kind: "in_days", days: 2 }, // Read before "tomorrow", which is part of it.
    listen(`the day after tomorrow, day after tomorrow, day after tmrw, day after, parso*, parson*, parsu*, परसों*, परसो*,
      நாளை மறுநாள்*, நாளைக்கு மறுநாள்*, நாளன்னைக்கு*, நாளான்னிக்கு*, மறுநாள்*, naalai marunaal*, nalai marunal*`),
  ],
  [
    { kind: "in_days", days: 1 },
    listen(`tomorrow*, tommorow*, tommorrow*, tomorow*, tmrw, tmrow, tmr, 2moro, 2mrw, next day, kal, कल, நாளை, நாளைக்கு*,
      நாளைக்கே*, naalai*, nalai*, naalaikku*, nalaikku*`),
  ],
  [
    { kind: "in_days", days: 0 },
    listen(`today*, tonight, this morning, this afternoon, this evening, aaj*, आज*, இன்று*, இன்னைக்கு*, இன்றைக்கு*, இன்னிக்கு*,
      inaiku*, innaikku*, innaiku*`),
  ],
  [
    { kind: "later" },
    listen(`next week*, next month*, after a week, after one week, in a week, after few days, after a few days, after some days,
      out of station, agle hafte*, agle mahine*, ek hafte baad, kuch din baad*, अगले हफ्ते*, अगले महीने*, अगले सप्ताह*,
      एक हफ्ते बाद*, कुछ दिन बाद*, அடுத்த வாரம்*, அடுத்த மாதம்*, ஒரு வாரம் கழித்து*`),
  ],
  ...[
    "sunday*, ravivar*, raviwar*, itvar*, itwar*, itwaar*, रविवार*, इतवार*, संडे*, ஞாயிறு*, ஞாயிற்று*",
    "monday*, mon, somvar*, somwar*, somvaar*, सोमवार*, मंडे*, திங்கள்*, திங்கட்*",
    "tuesday*, tue, tues, mangalvar*, mangalwar*, mangalvaar*, मंगलवार*, செவ்வாய்*",
    "wednesday*, wed, budhvar*, budhwar*, budhvaar*, बुधवार*, புதன்*",
    "thursday*, thu, thurs, guruvar*, guruwar*, brihaspativar*, veervar*, गुरुवार*, गुरूवार*, बृहस्पतिवार*, வியாழ*",
    "friday*, fri, shukravar*, shukrawar*, शुक्रवार*, வெள்ளி*",
    "saturday*, sat, weekend, shanivar*, shaniwar*, shanivaar*, शनिवार*, சனி*",
  ].map((names, weekday): [DayRef, Words] => [{ kind: "weekday", weekday }, listen(names)]),
];

/**
 * "Kal" is both yesterday and tomorrow, and "today" can be this morning's failed attempt. In a
 * clause about the past that asks for nothing, the day is not a wish.
 */
const PAST = pattern(`tha, thi, thhe, aaya*, aya, aaye*, gaya*, gayi*, gaye*, was, were, came, called, missed,
  था, थी, थे, आया*, आए, आये, गया*, गई*, வந்த*, இருந்த*`);
const REQUEST = pattern(`come, deliver*, send, please, bhej*, aana, aao, aa jao*, aa jana*, chahiye*, dena, भेज*, आना, आओ, आ जाओ*,
  आ जाना*, आइए*, चाहिए*, देना, வாருங்கள்*, வாங்க, அனுப்பு*`);
const MAYBE_PAST = pattern(`kal, parso*, aaj*, today, कल, परसों*, परसो*, आज*, இன்று*, இன்னைக்கு*`);
const YESTERDAY = pattern(`day before yesterday, yesterday*, last week*, last time*, pichhli baar*, पिछली बार*, நேற்று*, நேத்து*`);

const NUMBER_WORDS: Record<string, number> = {
  ...{ one: 1, two: 2, three: 3, four: 4, five: 5, ek: 1, do: 2, teen: 3, char: 4, paanch: 5 },
  ...{ एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, ஒரு: 1, இரண்டு: 2, ரெண்டு: 2, மூன்று: 3, மூணு: 3 },
};
const NUMBER = `(\\d{1,2}|${Object.keys(NUMBER_WORDS).join("|")})`;

const MONTHS = [
  "jan january जनवरी ஜனவரி",
  "feb february फरवरी பிப்ரவரி",
  "mar march मार्च மார்ச்",
  "apr april अप्रैल ஏப்ரல்",
  "may मई மே",
  "jun june जून ஜூன்",
  "jul july जुलाई ஜூலை",
  "aug august अगस्त ஆகஸ்ட்",
  "sep sept september सितंबर செப்டம்பர்",
  "oct october अक्टूबर அக்டோபர்",
  "nov november नवंबर நவம்பர்",
  "dec december दिसंबर दिसम्बर டிசம்பர்",
].map((names) => names.split(" "));
const MONTH = `(${MONTHS.flat().join("|")})`;
const monthNumber = (name = "") => MONTHS.findIndex((names) => names.includes(name)) + 1;

const NOT_A_DATE = "(?! (?:time|floor|attempt|cross|main|street|stage|phase|block|baar))";
/** Written dates and counted days: the pattern, and what its groups mean. */
const DATE_PATTERNS: [RegExp, (groups: string[]) => DayRef | null][] = (
  [
    [`(?:on )?(\\d{1,2})(?:st|nd|rd|th)? (?:of )?${MONTH}(?: \\d{4})?`, ([d, m]) => onDate(d, monthNumber(m))],
    [`(?:on )?${MONTH} (\\d{1,2})(?:st|nd|rd|th)?(?: \\d{4})?`, ([m, d]) => onDate(d, monthNumber(m))],
    // "28/12" arrives here as "28 month12", see `clausesOf` in meaning.ts.
    [`(?:on )?(\\d{1,2}) month(\\d{1,2})`, ([d, m]) => onDate(d, Number(m))],
    [`(?:on )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)${NOT_A_DATE}`, ([d]) => onDate(d, null)],
    ["(\\d{1,2}) ?(?:ஆம்|ம்)? ?தேதி[^ ]*", ([d]) => onDate(d, null)],
    ["(\\d{1,2}) (?:tarikh|tareekh|तारीख)", ([d]) => onDate(d, null)],
    [`(?:in|after) ${NUMBER} days?`, ([n]) => inDays(n)],
    [`${NUMBER} (?:days? later|din baad|din bad|din ke baad|दिन बाद|दिन के बाद|நாள்[^ ]* (?:கழித்து|பிறகு))`, ([n]) => inDays(n)],
  ] as [string, (groups: string[]) => DayRef | null][]
).map(([source, meaning]) => [new RegExp(`(?<= )(?:${source})(?= )`, "gu"), meaning]);

function onDate(day = "", month: number | null): DayRef | null {
  const isDate = Number(day) >= 1 && Number(day) <= 31 && (month === null || (month >= 1 && month <= 12));
  return isDate ? { kind: "date", day: Number(day), month } : null;
}

function inDays(count = ""): DayRef {
  return { kind: "in_days", days: NUMBER_WORDS[count] ?? Number(count) };
}

const HALF = "(am|pm|baje|bje|बजे|மணி[^ ]*|oclock|o clock)";
const AFTER_TIME = "(?: (?:ke baad|ke bad|ke pehle|se pehle|tak|के बाद|तक|से पहले|மேல்|பிறகு|முன்))?";
const BEFORE_TIME = "(?:(?:at|after|before|by|around|till|until) )?";
/** "6 pm", "after 6 pm", "between 4 and 6 pm", "6 baje ke baad". Minutes are gone by now: see `clausesOf`. */
const CLOCK = new RegExp(
  `(?<= )(?:(?:between |from )?\\d{1,2} (?:(?:to|and|se|till) )?)?${BEFORE_TIME}(\\d{1,2}) ?${HALF}${AFTER_TIME}(?= )`,
  "gu",
);
const BARE_CLOCK = /(?<= )(?:at|after|before|by|around) (\d{1,2})()(?= )/gu;

/** Takes out the days that are not wishes: "kal main ghar pe nahi tha" is about yesterday. */
export function forgetThePast(clause: string): string {
  const has = (words: RegExp) => clause.search(words) >= 0;
  const isAboutThePast = has(PAST) && !has(REQUEST) && !SLOT_WORDS.some(([, { words }]) => has(words));
  return (isAboutThePast ? clause.replace(MAYBE_PAST, GAP) : clause).replace(YESTERDAY, GAP);
}

/** Takes out the days and slots the customer rules out: "not tomorrow", "subah nahi". */
export function dropRuledOut(clause: string): string {
  return [...DAY_WORDS, ...SLOT_WORDS].reduce((left, [, { ruledOut }]) => left.replace(ruledOut, GAP), clause);
}

export interface When {
  day: DayRef | null;
  slot: Slot | "any" | null;
  text: string;
}

export function readWhen(said: string): When {
  let text = said;
  let day: DayRef | null = null;
  let slot: Slot | "any" | null = null;

  for (const [words, meaning] of DATE_PATTERNS) {
    text = text.replace(words, (match, ...groups: string[]) => {
      const found = meaning(groups);
      day ??= found;
      return found ? GAP : match;
    });
  }
  // "This evening" and "tonight" are a day and a slot in one.
  const both = text.match(/ (?:this (morning|afternoon|evening)|tonight) /);
  if (both) slot = (both[1] as Slot | undefined) ?? "evening";

  for (const [ref, { words }] of DAY_WORDS) {
    const left = text.replace(words, GAP);
    if (left !== text) day ??= ref;
    text = left;
  }
  for (const [name, { words }] of SLOT_WORDS) {
    const left = text.replace(words, GAP);
    if (left !== text) slot ??= name;
    text = left;
  }
  for (const clock of [CLOCK, BARE_CLOCK]) {
    text = text.replace(clock, (match, hour: string, half: string) => {
      const at = to24(Number(hour), half);
      if (at === null) return match;
      slot ??= at < 12 ? "morning" : at < 16 ? "afternoon" : "evening";
      return GAP;
    });
  }
  return { day, slot, text };
}

/** Nobody expects a courier at 3 AM: without am or pm, 1 to 7 is in the afternoon or evening. */
function to24(hour: number, half: string): number | null {
  if (hour < 1 || hour > 24) return null;
  if (half === "pm") return hour < 12 ? hour + 12 : hour;
  if (half === "am") return hour === 12 ? 0 : hour;
  return hour <= 7 ? hour + 12 : hour;
}
