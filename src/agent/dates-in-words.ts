import { addDays, istDate, weekdayOf } from "@/lib/ist";
import type { Slot } from "@/tms/types";
import type { Language } from "./language";
import type { DeliverySlot } from "./slots";

/**
 * Dates the way customers say them. Always with the calendar date next to it, because "kal" and "कल"
 * mean both yesterday and tomorrow.
 *
 * The names are written out here because servers do not all ship the same language data.
 */

const HINDI = {
  days: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
  months: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
};
const TAMIL = {
  days: ["ஞாயிற்றுக்கிழமை", "திங்கட்கிழமை", "செவ்வாய்க்கிழமை", "புதன்கிழமை", "வியாழக்கிழமை", "வெள்ளிக்கிழமை", "சனிக்கிழமை"],
  months: ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"],
};
const ENGLISH = {
  days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
const CALENDAR = { en: ENGLISH, hinglish: ENGLISH, hi: HINDI, ta: TAMIL };

/** Today, tomorrow and the day after. English has no short word for the last one. */
const NEAR: Record<Language, string[]> = {
  en: ["today", "tomorrow"],
  hinglish: ["aaj", "kal", "parso"],
  hi: ["आज", "कल", "परसों"],
  ta: ["இன்று", "நாளை", "நாளை மறுநாள்"],
};

const SLOT_NAMES: Record<Language, Record<Slot, string>> = {
  en: { morning: "in the morning", afternoon: "in the afternoon", evening: "in the evening" },
  hinglish: { morning: "subah", afternoon: "dopahar", evening: "shaam" },
  hi: { morning: "सुबह", afternoon: "दोपहर", evening: "शाम" },
  ta: { morning: "காலை", afternoon: "மதியம்", evening: "மாலை" },
};

/** Languages put a small word before or after a date, but not next to "tomorrow". */
const ON: Record<Language, (day: string) => string> = {
  en: (day) => `on ${day}`,
  hinglish: (day) => `${day} ko`,
  hi: (day) => `${day} को`,
  ta: (day) => day,
};

/** "tomorrow (Sat 26 Dec)", "कल (शनिवार, 26 दिसंबर)", or "on Mon 28 Dec" inside a sentence. */
export function dayInWords(date: string, language: Language, now: Date, inSentence = false): string {
  const { days, months } = CALENDAR[language];
  const [, month = 1, day = 1] = date.split("-").map(Number);
  const weekday = days[weekdayOf(date)]!;
  const exact = {
    en: `${weekday} ${day} ${months[month - 1]}`,
    hinglish: `${weekday} ${day} ${months[month - 1]}`,
    hi: `${weekday}, ${day} ${months[month - 1]}`,
    ta: `${weekday}, ${months[month - 1]} ${day}`,
  }[language];
  const near = NEAR[language].find((_, ahead) => addDays(istDate(now), ahead) === date);
  if (near) return `${near} (${exact})`;
  return inSentence ? ON[language](exact) : exact;
}

/** "tomorrow (Sat 26 Dec) in the morning", "kal (Sat 26 Dec) subah". */
export function slotInWords({ date, slot }: DeliverySlot, language: Language, now: Date, inSentence = true): string {
  return `${dayInWords(date, language, now, inSentence)} ${SLOT_NAMES[language][slot]}`;
}

/** "morning", "subah": the time of day alone. */
export function slotName(slot: Slot, language: Language): string {
  return SLOT_NAMES[language][slot].replace("in the ", "");
}
