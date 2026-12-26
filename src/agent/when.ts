import type { Slot } from "@/tms/types";
import type { DayRef, Time } from "./reading";
import { anyOf, pattern } from "./words";

/**
 * Finds the day and the part of the day in a message, in four languages.
 * It works on plain text (see `plain` in words.ts) and takes out the words it has understood.
 */

/** Stands where words were taken out, so that the words around it do not become neighbours. */
export const GAP = "·";
/** As long as the words it stands for, so that all the others keep their place. */
const gapFor = (words: string) => GAP.repeat(words.length);

const SLOT_WORDS: [Slot | "any", string][] = [
  [
    "any",
    `any time, anytime, any slot, any day, whenever, all day, whole day, full day, entire day, kabhi bhi, kabhi bhee, kisi bhi din,
     pura din, poora din, din bhar, कभी भी, किसी भी दिन, पूरा दिन, दिन भर, எந்த நாளும், எப்போது வேண்டுமானாலும், எப்போ வேணும்னாலும், எப்போ வேணாலும், எப்ப வேணாலும்,
     நாள் முழுவதும்`,
  ],
  [
    "morning",
    `morning*, mrng*, mrning*, morng*, mornin, moring*, forenoon, first half, 1st half, pehle half, pahle half, फर्स्ट हाफ, पहले हाफ, ஃபர்ஸ்ட் ஹாஃப்*, முதல் பாதி*, before noon, before lunch, before afternoon, subah*, subha, subhah, subhaa, suba, subh, subeh*, savere*, sawere*,
     dopahar se pehle*, dopahar se pahle*, dopahar ke pehle*, dophar se pehle*, dupahar se pehle*, lunch se pehle*,
     सुबह*, सुभह*, सवेरे*, दोपहर से पहले*, दोपहर के पहले*, लंच से पहले*, मॉर्निंग*, मोर्निंग*,
     காலை, காலையில*, காலைல*, காலைதான்*, காலைக்கு*, மதியம் முன்*, மதியத்துக்கு முன்*, மதியத்திற்கு முன்*, லஞ்சுக்கு முன்*, மார்னிங்*,
     kaalai*, kaalaila*, kalaila*, kaalaiyila*, kalaiyila*, kaalaile*, kalaile*, madhiyam munnadi*, madhiyathukku munnadi*`,
  ],
  [
    "afternoon",
    `afternoon*, second half, 2nd half, doosre half, dusre half, सेकंड हाफ, दूसरे हाफ, செகண்ட் ஹாஃப்*, இரண்டாம் பாதி*, aftrnoon*, aftnoon*, aftn, aftnn, aftrnn, noon, midday, mid day, lunch time, lunchtime, after lunch, before evening, lunch ke baad*, shaam se pehle*, sham se pehle*,
     लंच के बाद*, शाम से पहले*, சாயங்காலத்துக்கு முன்*, மாலைக்கு முன்*, dopahar*, dopehar*, dopeher*, dophar*, dupahar*, dopher*,
     दोपहर*, दुपहर*, आफ्टरनून*, மதியம்*, மதியத்தில*, மதியத்துல*, மதியான*, மத்தியான*, பிற்பகல்*, ஆஃப்டர்நூன்*, ஆப்டர்நூன்*, madhiyam*, mathiyam*, matiyam*,
     madhiyan*, mathiyan*, madhyan*, mathyan*, madhiyaan*, mathiyaan*, madhyaan*, mathyaan*`,
  ],
  [
    "evening",
    `evening*, evenin, eveng*, evng*, evg, eve, night*, nite, after office, after work, shaam*, sham, saam*, raat*, शाम, शामको, सायं*, रात, रातको, ईवनिंग*, इवनिंग*,
     மாலை, மாலையில*, மாலைல*, மாலைதான்*, மாலைக்கு*, மாலையே, சாயங்கால*, சாயந்திர*, சாயந்தர*, இரவு*, இரவில*, ராத்திரி*, ஈவினிங்*, ஈவ்னிங்*, maalai*, maalaila*, malaila*, saayanga*, sayanga*, saayanka*, sayanka*,
     saayandh*, sayandh*, saayanth*, sayanth*, saayandr*, sayandr*, rathiri*, raathiri*`,
  ],
];

const DAY_WORDS: [DayRef, string][] = [
  [
    { kind: "in_days", days: 2 }, // Read before "tomorrow", which is part of it.
    `the day after tomorrow, day after tomorrow, day after tmrw, day after, day aftr, parso, parsoo, parson, parsonn, parsu, prso, prson, परसों*, परसो*,
     நாளை மறுநாள்*, நாளைக்கு மறுநாள்*, நாளன்னைக்கு*, நாளன்னிக்கு*, நாளன்னைக்கி*, நாளன்னிக்கி*, நாளான்னிக்கு*, மறுநாள்*, naalai marunaal*, nalai marunal*,
     naalanni*, naalannai*, nalanni*, nalannai*`,
  ],
  [
    { kind: "in_days", days: 1 },
    `tomorrow*, tommorow*, tommorrow*, tomorow*, tomoro*, tomorro*, tommrow*, tmrw, tmrow, tmrrw, tmmrw, tmr, tmro, tomo, tomm, 2moro, 2mrw, 2mro, next day, nxt day,
     kal, kl, कल, நாளை, நாளைதான்*, நாளைக்கு*, நாளைக்கி*, நாளக்கி*, நாளக்கு*, நாளிக்கு*, நாளைக்கே*, naalai*, nalai*, naalaikku*, nalaikku*, naalaki*, nalaki*, naalakki*, nalakki*, naaliki*, naliki*,
     naalaku*, nalaku*, naalakku*, nalakku*`,
  ],
  [
    { kind: "in_days", days: 0 },
    `today*, tdy, 2day, tonight, tonite, 2nite, this morning, this afternoon, this evening, aaj, aajj, aajhi, आज, இன்று*, இன்னைக்கு*, இன்றைக்கு*, இன்னிக்கு*,
     இன்னைக்கே*, இன்னிக்கே*, இன்னக்கி*, இன்னிக்கி*, இன்னைக்கி*, இன்னக்கு*, inaiku*, innaikku*, innaiku*, innaike*, innaikke*, inniki*, innikki*, inniku*, innikku*, iniku, inniki*,
     innaki*, innaku*, indraikku*, indraiku*`,
  ],
  [
    { kind: "later" },
    `next week*, nxt week*, next wk*, nxt wk*, next month*, nxt month*, after a week, after one week, in a week, after few days, after a few days, after some days,
     out of station, agle hafte*, agle mahine*, ek hafte baad, kuch din baad*, अगले हफ्ते*, अगले महीने*, अगले सप्ताह*,
     एक हफ्ते बाद*, कुछ दिन बाद*, அடுத்த வாரம்*, அடுத்த மாதம்*, அடுத்த மாசம்*, ஒரு வாரம் கழித்து*, ஒரு வாரம் கழிச்சு*, adutha vaaram*, adutha varam*, adutha maasam*, adutha masam*,
     after new year*, after the new year*, next year*, new year ke baad*, agle saal*, month end*, end of the month*, end of month*, after the holidays*, after holidays*, after pongal*, after sankranti*, pongal ke baad*,
     in january, in jan, in february, in feb, january me, january mein, jan me, jan mein, नए साल के बाद*, नये साल के बाद*, अगले साल*, महीने के आखिर*, जनवरी में, फरवरी में, பொங்கலுக்கு அப்புறம்*, பொங்கலுக்கு பிறகு*,
     புத்தாண்டுக்கு அப்புறம்*, புத்தாண்டுக்கு பிறகு*, புத்தாண்டுக்குப் பிறகு*, நியூ இயர் அப்புறம்*, நியூ இயருக்கு அப்புறம்*, அடுத்த வருஷம்*, அடுத்த வருடம்*, ஜனவரில*, ஜனவரியில*`,
  ],
  [{ kind: "date", day: 1, month: 1 }, "new years day, new year day, on new year, new year ko, new year pe, नए साल पर, நியூ இயர் அன்னைக்கு"],
  [{ kind: "date", day: 31, month: 12 }, "new years eve, new year eve"],
  ...[
    "sunday*, ravivar*, raviwar*, itvar*, itwar*, itwaar*, रविवार*, इतवार*, संडे*, ஞாயிறு*, ஞாயிற்று*, சண்டே*, gnayiru*, gnaayiru*, nyayiru*, nyaayiru*, nyaayitru*, gnaayitru*",
    "monday*, mon, somvar*, somwar*, somvaar*, सोमवार*, मंडे*, திங்கள்*, திங்கட்*, திங்க கிழமை*, மண்டே*, thingal kizha*, thingal kila*, thingal*, thingakizh*, thingakila*, thinga kizha*, thinga kila*",
    "tuesday*, tue, tues, mangalvar*, mangalwar*, mangalvaar*, मंगलवार*, ट्यूजडे*, செவ்வாய்*, sevvai kizha*, sevvai kila*, sevvai*, sevvaai*",
    "wednesday*, wed, budhvar*, budhwar*, budhvaar*, बुधवार*, वेडनेसडे*, புதன்*, budhan kizha*, budhan kila*, pudhan kizha*, pudhan kila*, pudhan*, puthan kizha*, puthan kila*",
    "thursday*, thu, thurs, guruvar*, guruwar*, brihaspativar*, veervar*, गुरुवार*, गुरूवार*, बृहस्पतिवार*, थर्सडे*, வியாழ*, viyazhan kizha*, viyazhan kila*, viyazha*, vyazha*, viyaazha*",
    "friday*, fri, shukravar*, shukrawar*, शुक्रवार*, फ्राइडे*, வெள்ளி*, velli kizha*, velli kila*, vellikizha*, vellikila*",
    "saturday*, sat, weekend*, वीकेंड*, வீக்கெண்ட்*, வார இறுதி*, shanivar*, shaniwar*, shanivaar*, शनिवार*, सैटरडे*, சனி*, sani kizha*, sani kila*, sanikizha*, sanikila*",
  ].map((names, weekday): [DayRef, string] => [{ kind: "weekday", weekday }, names]),
];

const SLOTS = SLOT_WORDS.map(([slot, list]) => [slot, pattern(list)] as const);
const DAYS = DAY_WORDS.map(([day, list]) => [day, pattern(list)] as const);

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
  ...{ one: 1, two: 2, "a couple of": 2, "couple of": 2, three: 3, four: 4, five: 5, ek: 1, do: 2, teen: 3, char: 4, paanch: 5, oru: 1, rendu: 2, moonu: 3 },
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

const NOT_A_DATE = "(?! (?:time|floor|attempt|cross|main|street|stage|phase|block|baar|half))";
/** What people hang on the number: "29th", "29ஆம் தேதி", "29க்கு". */
const TH = "(?:st|nd|rd|th|ஆம்|ம்|க்கு|ல)?(?: தேதி[^ ]*)?";
/** Written dates and counted days: the pattern, and what its groups mean. */
const DATES: [string, (groups: string[]) => DayRef | null][] = [
  [`(?:on )?(\\d{1,2})${TH} (?:of )?${MONTH}(?: \\d{4})?`, ([d, m]) => onDate(d, monthNumber(m))],
  [`(?:on )?${MONTH} (\\d{1,2})${TH}(?: \\d{4})?`, ([m, d]) => onDate(d, monthNumber(m))],
  // "28/12" arrives here as "28 month12", see `clausesOf` in meaning.ts.
  [`(?:on )?(\\d{1,2}) month(\\d{1,2})`, ([d, m]) => onDate(d, Number(m))],
  [`(?:on )?(?:the )?(\\d{1,2})(?:st|nd|rd|th)${NOT_A_DATE}`, ([d]) => onDate(d, null)],
  ["(\\d{1,2}) ?(?:ஆம்|ம்)? ?தேதி[^ ]*", ([d]) => onDate(d, null)],
  ["(\\d{1,2}) (?:tarikh|tareekh|तारीख)", ([d]) => onDate(d, null)],
  ["(\\d{1,2}) (?:ko|को)", ([d]) => onDate(d, null)],
  [`(?:in|after) ${NUMBER} days?`, ([n]) => inDays(n)],
  [
    `(?!do day )${NUMBER} (?:days? (?:later|after|from now)|din (?:baad|bad|ke baad|ke bad|mein|me)|दिन (?:बाद|के बाद|में)` +
      "|நாள்[^ ]* (?:கழித்து|கழிச்சு|கழிச்சி|பிறகு|அப்புறம்|அப்பறம்)|நாளைக்கு (?:பிறகு|அப்புறம்|அப்பறம்)|naal[^ ]* (?:kazhi|kali|aprm|apram|appuram)[^ ]*)",
    ([n]) => inDays(n),
  ],
];
const DATE_PATTERNS = DATES.map(([source, meaning]) => [new RegExp(`(?<= )(?:${source})(?= )`, "gu"), meaning] as const);

function onDate(day = "", month: number | null): DayRef | null {
  const isDate = Number(day) >= 1 && Number(day) <= 31 && (month === null || (month >= 1 && month <= 12));
  return isDate ? { kind: "date", day: Number(day), month } : null;
}

function inDays(count = ""): DayRef {
  return { kind: "in_days", days: NUMBER_WORDS[count] ?? Number(count) };
}

const HALF = "(am|pm|baje|bje|बजे|மணி[^ ]*|mani|mani[ky]+u|oclock|o clock)";
const AFTER_IT = "ke baad|ke bad|k baad|k bad|के बाद|மேல்|மேல|பிறகு|அப்புறம்|mela|mel|apram|aprm|appuram";
const UNTIL_IT = "ke pehle|ke pahle|se pehle|se pahle|k pehle|k pahle|tak|से पहले|के पहले|तक|முன்[^ ]*|குள்ள[^ ]*|வரை[^ ]*|munnadi|munadi|kulla|varaikkum|varaikum";
/** "Between 10 and 12", "10 to 1", "4 se 6 baje ke beech". Not "2 to 3 days". */
const FROM_TO = new RegExp(
  `(?<= )(?:between |from )?(\\d{1,2}) ?${HALF}? (?:to|and|till|until|se|aur|से|और|முதல்) (\\d{1,2})(?: ?${HALF})?(?: (?:(?:ke|k|के) (?:beech|bich|bech|beach|बीच)[^ ]*|குள்ள[^ ]*))?` +
    "(?= )(?! (?:days?|din|दिन|நாள்[^ ]*|weeks?|hours?|hrs?|ghante|घंटे|minutes?|mins?|times|baar|people|log|rs|rupees|rupaye) )",
  "gu",
);
/** "6 pm", "after 6 pm", "12 baje se pehle". Minutes are gone by now: see `clausesOf`. */
const CLOCK = new RegExp(
  `(?<= )(?:(at|after|around|before|by|till|until) )?(\\d{1,2}) ?${HALF}(?: (?:(${UNTIL_IT})|${AFTER_IT}))?(?= )`,
  "gu",
);
const BARE_CLOCK = /(?<= )(at|after|around|before|by|till|until) (\d{1,2})(?= )/gu;
/** "4 ke baad aana": Hindi and Hinglish put the little word last, and often leave out "baje". */
const CLOCK_WITHOUT_BAJE = new RegExp(`(?<= )(\\d{1,2}) (?:(ke pehle|ke pahle|se pehle|se pahle|k pehle|k pahle|tak|से पहले|के पहले|तक)|ke baad|ke bad|k baad|k bad|के बाद)(?= )`, "gu");
const isUntil = (word: string | undefined) => ["before", "by", "till", "until"].includes(word ?? "");

// --- What does not suit them ------------------------------------------------------------------------

const withoutGroups = (source: string) => source.replace(/\((?!\?)/g, "(?:");
const A_DAY = `(?:${[...DATES.map(([source]) => withoutGroups(source)), anyOf(DAY_WORDS.map(([, list]) => list).join(","))].join("|")})`;
const A_SLOT = `(?:${anyOf(SLOT_WORDS.map(([, list]) => list).join(","))})`;
const BETWEEN_THEM = `(?: (?:${anyOf("ko, ke, ki, ka, in, the, at, on, of, को, के, की, का")})){0,3} `;
const DAY_AND_SLOT = `(?:${A_DAY}${BETWEEN_THEM}${A_SLOT}|${A_SLOT}${BETWEEN_THEM}${A_DAY})`;
export const A_TIME = `(?:${DAY_AND_SLOT}|${A_DAY}|${A_SLOT})`;

/** "I won't be home ...", "nobody is there ...", "don't schedule it for ...": English says it before the time. */
const CANNOT = `(?<!(?:why|was|were|did|had) )(?:${anyOf(`wont, will not, not, cant, cannot, can not, unable, never, dont, do not, nobody, no one, noone, busy, away, travelling, traveling`)})`;
const CANNOT_WHAT = `(?: (?:${anyOf(`be, available, home, there, here, free, around, able, to, at, in, on, by, for, during, the, my, a, it, this, that, any, will, is, are, receive, take,
  accept, collect, get, pick, up, come, deliver, send, bring, schedule, keep, book, plan, make, do, need, needed, want, wanted, parcel, package, delivery, order, door, gate, downstairs`)})){0,8} `;
/** "... I am not available", "... main nahi le paungi", "... என்னால வாங்க முடியாது": the others, and often English, say it after. */
const WORDS_BEFORE_THE_NOT = `(?: (?:${anyOf(`i, im, ill, am, we, will, is, be, its, it, we, are, that, would, the, time, slot, for, me, my, home, house, there, parcel, someone, delivery, also, too, any,
  main, mai, mein, mujhe, mujhse, hum, ham, humse, humko, koi, ghar, ghr, pe, par, pr, ko, ke, k, ka, ki, to, toh, bhi, hi, liye, order, sab, log, us, uss, is, iss, din, waqt, possible, available,
  मैं, मै, मुझे, मुझसे, हम, हमें, कोई, घर, पर, पे, को, के, का, की, में, तो, भी, ही, समय, टाइम, लिए, पार्सल, ऑर्डर, डिलीवरी, सब, लोग, उस, इस, दिन, वक्त,
  நான், நாங்க, என்னால, என்னால், எனக்கு, வீட்டில், வீட்டுல, வீட்ல, யாரும், யாருமே, வாங்க, வாங்கிக்க, வாங்கிக்கொள்ள, எடுக்க, எடுத்துக்க, இருக்க, வர, அது, அப்போ, பார்சல*, டெலிவரி*, நேரம், கூட,
  naan, ennala, enaku, enakku, veetla, vanga, vaanga, iruka, irukka, vara, yaarum`)})){0,6} `;
const NOT_THEN = `(?:${anyOf(`not available, not be available, not at home, not home, not there, not be there, not be home, not be at home, not free, not around, not in town, not possible, not suitable,
  not convenient, not good, not ok, not okay, not fine, not work, not suit, busy, unavailable, away, wont be, wont work, wont do, wont suit, cant, cannot, can not, doesnt work, doesnt suit,
  does not work, does not suit, nobody, no one, noone, difficult, tough, impossible, inconvenient,
  nahi, nahin, nhi, nai, mat, busy, bahar, mushkil, नहीं, नही, मत, व्यस्त, बिजी, बाहर, मुश्किल,
  முடியாது*, முடியல*, மாட்டேன்*, மாட்டோம்*, மாட்டாங்க*, இருக்கமாட்ட*, இல்ல, இல்லை, இருக்காது*, வேண்டாம்*, வேணாம்*, கஷ்டம்*, சரிப்படாது*, சரிவராது*, வசதிப்படாது*, வெளியே, வெளிய, பிஸி*,
  mudiyathu*, mudiyadhu*, mudiyaathu*, mudiyaadhu*, mudiyala*, maaten*, maatten*, matten*, maatanga*, maataanga*, maattanga*, mattanga*, matanga*, maatom*, illa, illai, irukkathu*, irukathu*, vendam*, venam*, venaam*, vendaam*, kashtam*`)})`;
/** "Kal subah ghar pe nahi tha" is why nobody opened the door. "Kal subah mat bhoolna" is no refusal, and "not a problem" is a yes. */
const UNLESS = `(?! (?:${anyOf(`tha, thi, the, thhe, aaya*, aya, aaye*, aye, mila*, hua, hui, bhool*, bhul*, था, थी, थे, आया*, आए*, आये*, मिला*, हुआ, हुई, भूल*, இருந்த*, வந்த*,
  problem, problems, a problem, an issue, any problem, be a problem, be an issue, be any problem`)}) )`;
/** "No evening", "any day except Monday". But "no tomorrow evening" is short for "No. Tomorrow evening!" */
const NO_BEFORE = `(?:no(?! ${DAY_AND_SLOT} )|except|except for|other than|apart from|excluding|(?<=any day |any time |anytime )but) (?:(?:come|deliver|send|it|on|in|by|the|be|home) ){0,4}`;
const NOT_AFTER = `(?: (?:is|will|ko|ke|par|pe|mein|को|के|पर|में)){0,2} (?:${[
  "not(?! (?:before|until|till|only|sure) )",
  "no(?! (?:problem|problems|issue|issues|worries|doubt) )",
  anyOf("alawa, ilawa, siwa, siva, chhod ke, chhod kar, chhodkar, chod ke, chod kar, chodkar, अलावा, सिवा, छोडकर, छोड कर, छोड के, வர வேண்டாம், தவிர"),
].join("|")})`;
const A_CLOCK_TIME = `(?:(?:at|after|around) )?\\d{1,2} ?${withoutGroups(HALF)}`;

/** First "not evening", then "morning not": in "tomorrow morning not evening" the "not" belongs to the evening. */
const RULED_OUT = [
  `${CANNOT}${CANNOT_WHAT}(?:${A_TIME}|${A_CLOCK_TIME})(?: (?:or|nor) (?:on |in the )?${A_TIME})*`,
  `${NO_BEFORE}(?:${A_DAY}|${A_SLOT})`,
  `${A_TIME}${WORDS_BEFORE_THE_NOT}${NOT_THEN}${UNLESS}`,
  `${A_TIME}${NOT_AFTER}${UNLESS}`,
].map((source) => new RegExp(`(?<= )(?:${source})(?= )`, "gu"));

/** "Not home till 5", "5 baje tak nahi rahunga": from then on they are. */
const NOT_UNTIL = [
  new RegExp(`(?<= )${CANNOT}${CANNOT_WHAT}(?:before|until|till) (?=\\d)`, "gu"),
  new RegExp(`(?<= )(\\d{1,2}) (?:(?:baje|bje|बजे) )?(?:tak|se pehle|se pahle|ke pehle|ke pahle|तक|से पहले|के पहले)${WORDS_BEFORE_THE_NOT}(?:nahi|nahin|nhi|nai|busy|bahar|नहीं|नही|बिजी|बाहर)(?= )`, "gu"),
];

/** "I was not home this morning", "aaj subah main ghar pe nahi tha": why nobody opened the door. */
const WAS_AWAY = [
  `(?:was|were|wasnt|werent) (?:(?:${anyOf("not, out, away, busy, at, home, in, the, on, my, office, work, travelling, traveling, sleeping, available, there, free, around")}) ){1,6}${A_TIME}`,
  `${A_TIME} (?:(?:i|we|nobody|no one) )?(?:was|were|wasnt|werent) (?:not|out|away|busy|at|in|travelling|traveling|sleeping|home|there)`,
  `${A_TIME}${WORDS_BEFORE_THE_NOT}(?:nahi|nahin|nhi|nai|busy|bahar|band|off|नहीं|नही|बिजी|बाहर|बंद)(?: (?:aaya|aaye|aayi|aya|aye|mila|mile|आया|आए|आये|आई|मिला))? (?:tha|thi|the|thhe|था|थी|थे)`,
].map((source) => new RegExp(`(?<= )(?:${source})(?= )`, "gu"));

/** Takes out the days that are not wishes: "kal main ghar pe nahi tha" is about yesterday. */
export function forgetThePast(clause: string): string {
  const has = (words: RegExp) => clause.search(words) >= 0;
  const left = WAS_AWAY.reduce((before, words) => before.replace(words, gapFor), clause);
  const isAboutThePast = has(PAST) && !has(REQUEST) && !SLOTS.some(([, words]) => has(words));
  return (isAboutThePast ? left.replace(MAYBE_PAST, GAP) : left).replace(YESTERDAY, GAP);
}

/**
 * "Tomorrow evening. Actually, make it Monday": the last word counts, and the first one is forgotten. "Tomorrow morning,
 * actually evening" still means tomorrow. And in "Why Monday? I want it tomorrow" the first day is ours, not theirs.
 */
export function forgetTheCorrected(clauses: string[]): string[] {
  const times = clauses.map((clause) => readWhen(dropRuledOut(clause).text));
  const namesATime = times.map(({ days, slots }) => days.length > 0 || slots.length > 0);
  const isCorrection = (i: number) => {
    const before = namesATime.lastIndexOf(true, i - 1);
    if (i === 0 || !namesATime[i] || before < 0) return false;
    // "Tomorrow, no, Monday" and "Monday evening, sorry, morning": one word between the two is enough.
    const between = clauses.slice(before + 1, i);
    return between.some((clause) => ONLY_A_NO.test(clause)) || [...between, clauses[i]!].some((clause) => CHANGED_THEIR_MIND.test(clause));
  };
  const last = clauses.findLastIndex((_, i) => isCorrection(i));
  const only = last >= 0 && times[last]!.days.length === 0 ? "slots" : "all";
  const hasAWish = clauses.some((clause, i) => namesATime[i] && !ASKS_WHY.test(clause));
  return clauses.map((clause, i) => {
    if (ASKS_WHY.test(clause) && hasAWish) return readWhen(clause).text;
    return i < last ? readWhen(clause, only).text : clause;
  });
}

const CHANGED_THEIR_MIND = new RegExp(
  `^ (?:(?:no|oh|sorry|but|and|wait|hmm|ok|nahi|arre|are) )*(?:${anyOf(`actually, rather, i mean, i meant, make it, make that, wait, scratch that, on second thought, on second thoughts, oops, better make it, matlab, mera matlab, balki,
    असल में, बल्कि, मेरा मतलब, मतलब, இல்ல இல்ல, sorry sorry, nahi nahi, नहीं नहीं, no no`)}) `,
  "u",
);
const ONLY_A_NO = new RegExp(`^ (?:${anyOf("no, nope, nah, sorry, oops, nahi, nahin, nhi, nai, नहीं, नही, இல்ல, இல்லை, illa, illai")}) $`, "u");
const ASKS_WHY = new RegExp(`^ (?:(?:but|and|par, lekin) )?(?:${anyOf("why, kyun, kyu, kyon, क्यों, लेकिन क्यों, ஏன்")}) `, "u");

/** Takes out the days and times that do not suit the customer: "not tomorrow", "subah main nahi le paungi". */
export function dropRuledOut(clause: string): { text: string; refused: Time[] } {
  const refused: Time[] = [];
  const from = clause.replace(NOT_UNTIL[0]!, "after ").replace(NOT_UNTIL[1]!, "after $1");
  const text = RULED_OUT.reduce(
    (left, words) =>
      left.replace(words, (match) => {
        const { day, slot, days } = readWhen(` ${match} `);
        refused.push({ day, slot }, ...days.slice(1).map((other) => ({ day: other, slot: null })));
        return gapFor(match);
      }),
    from,
  );
  return { text, refused };
}

export interface When extends Time {
  text: string;
  /** All of them. `day` and `slot` are the ones to go on with. */
  days: DayRef[];
  slots: (Slot | "any")[];
}

interface Found<T> {
  is: T;
  at: number;
}

export function readWhen(said: string, only: "all" | "slots" = "all"): When {
  let text = said;
  const days: Found<DayRef>[] = [];
  const slots: Found<Slot | "any">[] = [];
  /** Takes the words out, and keeps what they mean and where they stood. Null: it is no such thing after all. */
  const take = <T>(found: Found<T>[], words: RegExp, meaning: (groups: string[]) => T | null) => {
    text = text.replace(words, (match: string, ...rest: unknown[]) => {
      const is = meaning(rest.slice(0, -2) as string[]);
      if (is === null) return match;
      found.push({ is, at: rest.at(-2) as number });
      return gapFor(match);
    });
  };

  if (only === "all") for (const [words, meaning] of DATE_PATTERNS) take(days, words, meaning);
  // "This evening" and "tonight" are a day and a slot in one.
  for (const { 1: slot, index } of text.matchAll(/(?<= )(?:this (morning|afternoon|evening)|tonight|tonite|2nite)(?= )/gu)) {
    slots.push({ is: (slot as Slot | undefined) ?? "evening", at: index });
  }
  if (only === "all") for (const [day, words] of DAYS) take(days, words, () => day);
  for (const [slot, words] of SLOTS) take(slots, words, () => slot);

  // "Morning, around 10": the word says it already. The hour only counts when there is no word.
  const byTheClock: Found<Slot | "any">[] = [];
  const at = (hour: string, half: string, isEnd: boolean): Slot | null => {
    const start = to24(Number(hour), half);
    if (start === null) return null;
    // "Before 12" and "10 to 12" end at noon: that is the morning, and not the afternoon.
    const time = isEnd ? start - 1 : start;
    return time < 12 ? "morning" : time < 16 ? "afternoon" : "evening";
  };
  take(byTheClock, FROM_TO, ([start, half, end, endHalf]) => between([start!, half], [end!, endHalf]));
  take(byTheClock, CLOCK, ([before, hour, half, until]) => at(hour!, half!, Boolean(until) || isUntil(before)));
  take(byTheClock, BARE_CLOCK, ([before, hour]) => at(hour!, "", isUntil(before)));
  take(byTheClock, CLOCK_WITHOUT_BAJE, ([hour, until]) => at(hour!, "", Boolean(until)));
  // "Any time after 5" is the evening.
  if (slots.every(({ is }) => is === "any")) slots.push(...byTheClock);

  return { ...choose(days, slots, said), text, days: days.map(({ is }) => is), slots: slots.map(({ is }) => is) };
}

/**
 * Which of them do they want? "Tomorrow morning or Monday evening" is no Monday morning: a day and a time that stand
 * together belong together, and the first such pair counts.
 */
function choose(days: Found<DayRef>[], slots: Found<Slot | "any">[], said: string): Time {
  const exact = slots.filter(({ is }) => is !== "any");
  const times = (exact.length > 0 ? exact : slots).toSorted((a, b) => a.at - b.at);
  const isTogether = (a: number, b: number) => !said.slice(Math.min(a, b), Math.max(a, b)).includes("|");
  const inOrder = days.toSorted((a, b) => a.at - b.at);
  for (const day of inOrder) {
    const [closest] = times.filter((slot) => isTogether(day.at, slot.at)).sort((a, b) => Math.abs(a.at - day.at) - Math.abs(b.at - day.at));
    if (closest) return { day: day.is, slot: closest.is };
  }
  return { day: inOrder[0]?.is ?? null, slot: times[0]?.is ?? null };
}

/** The slot that the middle falls into: "10 to 12" is the morning, and "2 to 5" the afternoon. "9 to 5" is all day. */
function between([start, startHalf]: [string, string?], [end, endHalf = ""]: [string, string?]): Slot | "any" | null {
  const until = to24(Number(end), endHalf);
  // "4 to 6 pm" begins at 4 PM, but "10 to 12 pm" does not begin at night.
  const from = [startHalf ?? endHalf, startHalf ?? ""].map((half) => to24(Number(start), half)).find((hour) => hour !== null && until !== null && hour < until);
  if (from === undefined || from === null || until === null) return null;
  if (until - from > 6) return "any";
  const middle = (from + until) / 2;
  return middle < 12 ? "morning" : middle < 16.5 ? "afternoon" : "evening";
}

/** Nobody expects a courier at 3 AM: without am or pm, 1 to 7 is in the afternoon or evening. */
function to24(hour: number, half: string): number | null {
  if (hour < 1 || hour > 24) return null;
  if (half === "pm") return hour < 12 ? hour + 12 : hour;
  if (half === "am") return hour === 12 ? 0 : hour;
  return hour <= 7 ? hour + 12 : hour;
}
