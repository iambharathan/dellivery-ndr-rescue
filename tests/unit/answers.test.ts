import { describe, expect, it } from "vitest";
import { answersFor } from "@/agent/answers";
import { LANGUAGES, type Language } from "@/agent/language";
import { daysToOffer, slotProblem } from "@/agent/slots";
import { addDays } from "@/lib/ist";
import { PureChat } from "../support/pure-chat";

/** The buttons under the agent's question. A tap is a message, so the agent must understand its words. */

const buttonsOf = (chat: PureChat) =>
  answersFor(chat.last.state.question, chat.language, chat.now).flatMap(({ answers }) => answers.map(({ says }) => says));
const asks = (chat: PureChat) => chat.last.state.question?.ask ?? null;
const eachLanguage = describe.each(LANGUAGES.map((language) => [language] as [Language]));

eachLanguage("answers to tap, in %s", (language) => {
  it("agrees to the slot we offer, or asks for another one", () => {
    const [yes, otherTime] = buttonsOf(new PureChat({}, language));
    expect(new PureChat({}, language).say(yes!).sent).toEqual([{ action: "reattempt", date: "2026-12-26", slot: "evening" }]);
    const chat = new PureChat({}, language).say(otherTime!);
    expect([asks(chat), chat.sent]).toEqual(["day", []]);
  });

  it("books any time of any day with one tap and a yes, all year round", () => {
    for (let ahead = 0; ahead < 366; ahead += 1) {
      const now = new Date(`${addDays("2026-12-25", ahead)}T14:00:00+05:30`);
      const rows = answersFor({ ask: "day" }, language, now);
      expect(rows.length).toBeGreaterThanOrEqual(2);
      const offers = rows.flatMap(({ answers }) =>
        answers.map(({ says }) => {
          const chat = new PureChat({}, language);
          chat.now = now;
          const question = chat.say(says).last.state.question;
          expect(chat.language).toBe(language);
          return question?.ask === "yes_no" && !question.ours ? question.offer : says;
        }),
      );
      for (const offer of offers) {
        expect(offer).toEqual([{ action: "reattempt", date: expect.any(String), slot: expect.any(String) }]);
        const [slot] = offer as unknown as [{ date: string; slot: "morning" }];
        expect(slotProblem(slot, now)).toBeNull();
      }
      // Every button is a different slot, and no day is missing that the agent has named.
      expect(new Set(offers.map((offer) => JSON.stringify(offer))).size).toBe(rows.length * 3);
      expect(rows.length).toBe(daysToOffer(now).length);
    }
  });

  it("leaves out the times that they have refused", () => {
    const refuse = { en: "Not tomorrow", hinglish: "kal nahi", hi: "कल नहीं", ta: "நாளைக்கு வேண்டாம்" }[language];
    const buttons = buttonsOf(new PureChat({}, language).say(refuse));
    expect(buttons).toHaveLength(3);
    const booked = buttons.map((slot) => new PureChat({}, language).say(refuse).say(slot).say("yes").sent);
    expect(booked).toEqual(["morning", "afternoon", "evening"].map((slot) => [{ action: "reattempt", date: "2026-12-28", slot }]));
  });

  it("names what to change", () => {
    const askWhat = () => new PureChat({}, language).say({ en: "Something else", hinglish: "Kuch badalna hai", hi: "कुछ बदलना है", ta: "வேற மாதிரி மாற்றணும்" }[language]);
    expect(asks(askWhat())).toBe("change");
    const next = buttonsOf(askWhat()).map((topic) => {
      const { question } = askWhat().say(topic).last.state;
      return question?.ask === "yes_no" ? question.offer.map((change) => change.action) : question?.ask;
    });
    expect(next).toEqual(["day", "address", ["prepaid"]]);
  });

  it("says that there is no landmark", () => {
    const chat = new PureChat({ reasonCode: "ADDRESS_ISSUE", courierRemark: "Landmark missing" }, language);
    expect(asks(chat)).toBe("landmark");
    const [none] = buttonsOf(chat);
    expect(asks(chat.say(none!))).toBe("yes_no");
  });

  it("says that the house has no number", () => {
    const street = { en: "Rose Villa, Hill Road", hinglish: "Rose Villa, Hill Road mein rehta hu", hi: "रोज़ विला, हिल रोड", ta: "ரோஸ் வில்லா, ஹில் ரோடு" }[language];
    const chat = new PureChat({ reasonCode: "ADDRESS_ISSUE", courierRemark: "Address not found" }, language).say(street);
    expect(asks(chat)).toBe("number");
    const [none] = buttonsOf(chat);
    expect(asks(chat.say(none!))).toBe("pincode");
  });
});

it("offers nothing to tap where only the customer knows the answer, or nothing was asked", () => {
  const now = new Date("2026-12-25T15:00:00+05:30");
  for (const ask of ["address", "house", "street", "pincode"] as const) expect(answersFor({ ask }, "en", now)).toEqual([]);
  expect(answersFor(null, "en", now)).toEqual([]);
});
