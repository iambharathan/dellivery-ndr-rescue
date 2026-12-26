import { LANGUAGES, type Language } from "./language";

/**
 * What a brand wants from the agent. Three choices, and no free text: a brand that could write its own
 * sentences could also write a promise.
 */

/** Only the greeting and the good news change with the tone, see tones.ts. */
export const TONES = ["friendly", "formal", "casual"] as const;
export type Tone = (typeof TONES)[number];

/** What the agent may change on its own. A new slot and STOP are not in the list, because they are always possible. */
export const CHOICES = ["address", "prepaid", "rto"] as const;
export type Choice = (typeof CHOICES)[number];

export interface BrandPolicy {
  tone: Tone;
  may: Choice[];
  /** The languages we write in, at least one. The agent reads all four, whatever stands here. */
  languages: Language[];
}

/** For every brand that has not chosen anything. */
export const STANDARD: BrandPolicy = { tone: "friendly", may: [...CHOICES], languages: [...LANGUAGES] };

/** Who writes Hindi can read Hinglish, and the other way round. For everybody else, English is the next best. */
const NEXT_BEST: Record<Language, Language[]> = {
  en: ["hinglish", "hi", "ta"],
  hinglish: ["hi", "en", "ta"],
  hi: ["hinglish", "en", "ta"],
  ta: ["en", "hinglish", "hi"],
};

/** The language that the customer wants, or the nearest one that the brand allows. */
export function languageFor(wanted: Language, { languages }: BrandPolicy): Language {
  return [wanted, ...NEXT_BEST[wanted]].find((language) => languages.includes(language)) ?? "en";
}
