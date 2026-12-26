import { answersFor } from "./answers";
import type { Decision } from "./decide";
import type { Language } from "./language";
import { write, type Part, type Voice } from "./messages";
import { askedPart, type Question } from "./state";

/**
 * On the phone: the agent's texts for the ear, and keys to press instead of typing.
 *
 * Nothing is decided here. A key sends the words of a button (see answers.ts) as an ordinary message. So a call can
 * do nothing that the chat cannot do, and everything that is said also stands in the chat.
 */

/** One text twice: to read along, and for the voice. */
export interface Speech {
  text: string;
  voice: string;
}

/** What can be pressed now, and how the voice says it. */
export interface Menu {
  voice: string;
  keys: Key[];
}

export interface Key {
  key: string;
  label: string;
  /** Sent as the customer's message. */
  says?: string;
  /** Or one more choice: first the day, then the time of day. */
  then?: Menu;
}

type Spoken = "en" | "hi" | "ta";
/** Hinglish is a way to write. Aloud it is Hindi, and a Hindi voice needs Hindi letters. */
export const SPOKEN: Record<Language, Spoken> = { en: "en", hinglish: "hi", hi: "hi", ta: "ta" };

/** What the agent says on the phone. When keys cannot answer its question, or there is none, it says goodbye. */
export function aloud({ reply, state: { question } }: Pick<Decision, "reply" | "state">, voice: Voice): Speech {
  const parts = reply.filter(({ say }) => say !== "how_to_stop" && say !== "any_language");
  if (question && needsWords(question)) parts.push({ say: "write_it_here" });
  if (!question || needsWords(question)) parts.push({ say: "goodbye" });
  const inWords = (language: Language) => parts.map((part) => said(part, { ...voice, language })).join(" ");
  return { text: inWords(voice.language), voice: inWords(SPOKEN[voice.language]) };
}

function said(part: Part, voice: Voice): string {
  const text = write([part], voice);
  // What comes after the question mark is how to type the answer. On the phone there are keys.
  const isQuestion = part.say === "question" && text.includes("?");
  const spoken = forTheEar(isQuestion ? text.slice(0, text.lastIndexOf("?") + 1) : text, voice.language);
  // A payment link ends without a full stop.
  return /[.?!।]$/.test(spoken) ? spoken : spoken + fullStop(voice.language);
}

/** The keys for the open question, or null when it needs words: nobody can press an address. */
export function menuFor(question: Question | null, language: Language, now: Date): Menu | null {
  if (!question || needsWords(question)) return null;
  const rows = answersFor(question, language, now);
  // The same buttons, in the language of the voice.
  const spoken = SPOKEN[language];
  const heard = answersFor(question, spoken, now);
  const menus = rows.map(({ answers }, row): Menu => ({
    voice: press(heard[row]!.answers.map(({ label }) => label), spoken),
    keys: answers.map(({ label, says }, i) => ({ key: `${i + 1}`, label, says })),
  }));
  const days = (): Menu => ({
    voice: press(heard.map(({ title = "" }) => title), spoken),
    keys: rows.map(({ title = "" }, i) => ({ key: `${i + 1}`, label: title, then: menus[i] })),
  });
  const { voice, keys } = question.ask === "day" ? days() : menus[0]!;
  const { person, stop } = WORDS[language];
  return {
    voice: `${voice} ${PRESS[spoken].person} ${PRESS[spoken].stop}`,
    // STOP cannot be taken back, so its key is not next to the 9, nor to the 1 and 2.
    keys: [...keys, { key: "9", ...person }, { key: "7", label: stop, says: "STOP" }],
  };
}

const needsWords = (question: Question): boolean => askedPart(question) !== null;

/** "For yes, press 1. For another time, press 2." */
const press = (labels: string[], language: Spoken): string =>
  labels.map((label, i) => PRESS[language].key(forTheEar(label, language).replace(/,$/, ""), i + 1)).join(" ");

const PRESS: Record<Spoken, { key: (label: string, key: number) => string; person: string; stop: string }> = {
  en: {
    key: (label, key) => `For ${/\d/.test(label) ? label : label.toLowerCase()}, press ${key}.`,
    person: "To talk to a person, press 9.",
    stop: "To get no more messages, press 7.",
  },
  hi: {
    // Two of the labels change before "के लिए".
    key: (label, key) => `${label.replace(/^कोई /, "किसी ").replace(/^पता$/, "पते")} के लिए ${key} दबाइए।`,
    person: "किसी इंसान से बात करने के लिए 9 दबाइए।",
    stop: "मैसेज बंद करने के लिए 7 दबाइए।",
  },
  ta: {
    key: (label, key) => `${label} என்றால் எண் ${key}-ஐ அழுத்துங்கள்.`,
    person: "எங்கள் குழுவில் ஒருவரிடம் பேச எண் 9-ஐ அழுத்துங்கள்.",
    stop: "மெசேஜ் வேண்டாம் என்றால் எண் 7-ஐ அழுத்துங்கள்.",
  },
};

const WORDS: Record<Language, { person: { label: string; says: string }; stop: string; rupees: string; link: string }> = {
  en: {
    person: { label: "Talk to a person", says: "I want to talk to a person" },
    stop: "No more messages",
    rupees: "rupees",
    link: "the link is in our chat",
  },
  hinglish: {
    person: { label: "Kisi se baat karni hai", says: "Kisi insaan se baat karni hai" },
    stop: "Message band kijiye",
    rupees: "rupaye",
    link: "link hamari chat mein hai",
  },
  hi: {
    person: { label: "किसी से बात करनी है", says: "किसी इंसान से बात करनी है" },
    stop: "मैसेज बंद कीजिए",
    rupees: "रुपये",
    link: "लिंक हमारी चैट में है",
  },
  ta: {
    person: { label: "ஒருவரிடம் பேச", says: "ஒருவரிடம் பேச வேண்டும்" },
    stop: "மெசேஜ் வேண்டாம்",
    rupees: "ரூபாய்",
    link: "லிங்க் நம் சாட்டில் உள்ளது",
  },
};

const fullStop = (language: Language): string => (language === "hi" ? "।" : ".");

/** A voice stumbles over signs and short forms: "₹1,299", "(Sat 26 Dec)", "📅". */
function forTheEar(text: string, language: Language): string {
  const { rupees, link } = WORDS[language];
  return (
    text
      .replace(/https?:\/\/\S+/g, link)
      // A pincode, digit by digit.
      .replace(/(?<![\d,])\d{6}(?!\d)/g, (pincode) => [...pincode].join(" "))
      .replace(/₹([\d,]+)/g, (_, amount: string) => `${amount.replaceAll(",", "")} ${rupees}`)
      .replace(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat) (\d+) ([A-Z][a-z]{2})\b/g, (_, day: string, date: string, month: string) => `${inFull(day)} ${date} ${inFull(month)}`)
      .replace(/ \(([^)]*)\)/g, ", $1,")
      .replace(/\p{Extended_Pictographic}\uFE0F? ?/gu, "")
      .replace(/:\n/g, ": ")
      .replace(/\n+/g, `${fullStop(language)} `)
      .replace(/,(?=[,.?!।])/g, "")
      .trim()
  );
}

const NAMES =
  "Sunday Monday Tuesday Wednesday Thursday Friday Saturday January February March April May June July August September October November December".split(" ");
const inFull = (short: string): string => NAMES.find((name) => name.startsWith(short)) ?? short;
