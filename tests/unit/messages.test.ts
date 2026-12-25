import { describe, expect, it } from "vitest";
import { dayInWords, slotInWords } from "@/agent/dates-in-words";
import { LANGUAGES } from "@/agent/language";
import { preview, TEXT_KEYS } from "@/agent/messages";
import { FRIDAY, PARCEL } from "../support/pure-chat";

const facts = { ...PARCEL, paymentLink: "https://pay.dellivery.example/DLV100" };
const slot = { date: "2026-12-28", slot: "evening" } as const;
const all = TEXT_KEYS.flatMap((key) =>
  LANGUAGES.map((language) => ({ key, language, text: preview(key, { language, facts, now: FRIDAY }, slot) })),
);

describe("every text of the agent", () => {
  it("exists in all four languages, with every gap filled", () => {
    expect(all.length).toBe(TEXT_KEYS.length * 4);
    for (const { key, language, text } of all) {
      expect(text.length, `${key} ${language}`).toBeGreaterThan(5);
      expect(text, `${key} ${language}`).not.toMatch(/undefined|null|NaN|\[object|\$\{/);
      expect(text, `${key} ${language}`).not.toMatch(/ {2}|^\s|\s$/);
    }
  });

  it("is written in the script of its language", () => {
    for (const { key, language, text } of all) {
      if (key === "any_language") continue; // Names all the languages, each in its own script.
      expect(/\p{Script=Devanagari}/u.test(text), `${key} ${language}`).toBe(language === "hi");
      expect(/\p{Script=Tamil}/u.test(text), `${key} ${language}`).toBe(language === "ta");
    }
  });

  it("never promises money: discounts and refunds appear only where we say no", () => {
    const promise = /discount|refund|cashback|free|compensat|छूट|रिफ़?ंड|मुफ़?्त|வாபஸ்|தள்ளுபடி|இலவச|பணத்தைத் திருப்ப/iu;
    expect([...new Set(all.filter(({ text }) => promise.test(text)).map(({ key }) => key))]).toEqual(["no_promise"]);
  });

  it("does not repeat the customer's full name or phone number", () => {
    for (const { text } of all) expect(text).not.toMatch(/Sharma|\d{10}/);
  });
});

describe("dates in words", () => {
  it.each([
    ["en", "tomorrow (Sat 26 Dec) in the morning"],
    ["hinglish", "kal (Sat 26 Dec) subah"],
    ["hi", "कल (शनिवार, 26 दिसंबर) सुबह"],
    ["ta", "நாளை (சனிக்கிழமை, டிசம்பர் 26) காலை"],
  ] as const)("%s", (language, words) => {
    expect(slotInWords({ date: "2026-12-26", slot: "morning" }, language, FRIDAY)).toBe(words);
  });

  it("names the date when the day has no short name", () => {
    expect(slotInWords(slot, "en", FRIDAY)).toBe("on Mon 28 Dec in the evening");
    expect(dayInWords("2026-12-28", "en", FRIDAY)).toBe("Mon 28 Dec");
  });
});
