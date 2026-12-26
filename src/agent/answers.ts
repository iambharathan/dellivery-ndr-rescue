import { dayInWords, slotInWords, slotName } from "./dates-in-words";
import type { Language } from "./language";
import { slotsToOffer } from "./slots";
import type { Question } from "./state";

/**
 * Answers to tap instead of typing, like the buttons on WhatsApp.
 *
 * A tap sends `says` as an ordinary message. So there is only one way into the agent, and a tap can do nothing
 * that typing cannot. The tests check that the agent understands every one of them.
 */
export interface Answer {
  label: string;
  says: string;
}

export interface AnswerRow {
  /** The day, when the buttons are times. */
  title?: string;
  answers: Answer[];
}

const WORDS: Record<Language, { yes: string; no: string; otherTime: string; topics: string[] }> = {
  en: { yes: "Yes", no: "No", otherTime: "Another time", topics: ["Day and time", "Address", "Payment"] },
  hinglish: { yes: "Haan", no: "Nahi", otherTime: "Koi aur time", topics: ["Din aur time", "Address", "Payment"] },
  hi: { yes: "हाँ", no: "नहीं", otherTime: "कोई और समय", topics: ["दिन और समय", "पता", "भुगतान"] },
  ta: { yes: "ஆம்", no: "இல்லை", otherTime: "வேறு நேரம்", topics: ["நாள், நேரம்", "முகவரி", "பணம் செலுத்தும் முறை"] },
};

export function answersFor(question: Question | null, language: Language, now: Date): AnswerRow[] {
  const { yes, no, otherTime, topics } = WORDS[language];
  const row = (...words: string[]): AnswerRow[] => [{ answers: words.map((word) => ({ label: word, says: word })) }];
  switch (question?.ask) {
    case "yes_no": {
      const [first, ...others] = question.offer;
      const isOnlyOurSlot = question.ours && first?.action === "reattempt" && others.length === 0 && !question.orReturn && !question.showAddress;
      return row(yes, isOnlyOurSlot ? otherTime : no);
    }
    case "number":
    case "landmark":
      return row(no);
    case "change":
      return row(...topics);
    case "day": {
      // The same days that the question names.
      const slots = slotsToOffer(now, question.without);
      const days = [...new Set(slots.map(({ date }) => date))];
      return days.map((day) => ({
        title: dayInWords(day, language, now),
        answers: slots
          .filter(({ date }) => date === day)
          .map((slot) => ({ label: slotName(slot.slot, language), says: slotInWords(slot, language, now, false) })),
      }));
    }
    default:
      return [];
  }
}
