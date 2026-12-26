import { describe, expect, it } from "vitest";
import { openChat } from "@/agent/decide";
import { LANGUAGES, type Language } from "@/agent/language";
import { preview, write, type TextKey } from "@/agent/messages";
import { CHOICES, languageFor, STANDARD, TONES, type BrandPolicy, type Choice } from "@/agent/policy";
import type { Facts } from "@/agent/state";
import { IN_TONE } from "@/agent/tones";
import { policyText } from "@/ops/labels";
import { loadSamples } from "../../evals/samples";
import { FRIDAY, PARCEL, PureChat } from "../support/pure-chat";

/** What a brand may choose: the tone, what the agent changes on its own, and the languages. */

const without = (...choices: Choice[]): BrandPolicy => ({ ...STANDARD, may: CHOICES.filter((one) => !choices.includes(one)) });
const chatWith = (policy: BrandPolicy, facts: Partial<Facts> = {}, language: Language = "en") => new PureChat({ ...facts, policy }, language);
const asks = (chat: PureChat) => chat.last.reply.map((part) => part.say);

const REFUSED = { reasonCode: "CUSTOMER_REFUSED", courierRemark: "Refused at door" };
const NO_CASH = { reasonCode: "COD_NOT_READY", courierRemark: "Customer did not have cash" };
const NO_HOUSE = { reasonCode: "ADDRESS_ISSUE", courierRemark: "Address incomplete, house number missing" };
const TOMORROW_MORNING = { action: "reattempt", date: "2026-12-26", slot: "morning" };

describe("a brand that decides about returns itself", () => {
  const policy = without("rto");

  it("is not offered a return, and a person gets those who want one", () => {
    const chat = chatWith(policy, REFUSED);
    expect(chat.last.state.question).toMatchObject({ orReturn: false });
    expect(chat.text).not.toMatch(/send it back|return/i);
    chat.say("I don't want it any more, please cancel it");
    expect(chat.last).toMatchObject({ rule: "the brand leaves this to a person", status: "needs_human", changes: [] });
    expect(chat.text).toBe("Okay, I have passed this on to our team. They decide about it and will write to you here.");
    expect(chat.sent).toEqual([]);
  });

  it("still gets its delivery when the customer thinks again", () => {
    const chat = chatWith(policy, REFUSED).say("cancel it").say("ok fine, bring it tomorrow morning").say("yes");
    expect(chat.sent).toEqual([TOMORROW_MORNING]);
    expect(chat.last.status).toBe("resolved");
  });

  it("asks a person when no day suits the customer, instead of asking for one again and again", () => {
    const chat = chatWith(policy, REFUSED).say("no");
    expect(chat.last.state.question).toEqual({ ask: "day" });
    expect(chat.say("no").last.status).toBe("needs_human");
  });

  it("does not guess when somebody wants both", () => {
    const chat = chatWith(policy).say("cancel it. or come on monday evening");
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: "reattempt", date: "2026-12-28", slot: "evening" }], orReturn: false });
  });
});

describe("a brand that checks new addresses itself", () => {
  const policy = without("address");

  it("gets the whole address from the agent, and only the decision is left for the person", () => {
    const chat = chatWith(policy, NO_HOUSE);
    expect(chat.last.state.question).toEqual({ ask: "house" });
    chat.say("Flat 302, Shanti Apartments").say("near City Mall").say("come tomorrow evening");
    expect(chat.sent).toEqual([]);
    expect(chat.last).toMatchObject({ rule: "the brand leaves this to a person", status: "needs_human" });
    // The form of the desk is filled in from here.
    expect(chat.last.state.draft.address).toMatchObject({ line1: "Flat 302, Shanti Apartments", landmark: expect.stringContaining("City Mall") });
  });

  it("does not need anybody when the address on file is right", () => {
    const chat = chatWith(policy, NO_HOUSE).say("the address is correct, come tomorrow morning").say("yes");
    expect(chat.sent).toEqual([TOMORROW_MORNING]);
  });
});

describe("a brand that takes only cash", () => {
  const policy = without("prepaid");

  it("offers a day and no link when there was no cash", () => {
    const chat = chatWith(policy, NO_CASH);
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: "reattempt" }] });
    expect(chat.text).not.toMatch(/online|link/);
  });

  it.each(["can I pay online?", "I still have no cash", "change the payment", "send me the payment link", "gpay karna hai", "online payment pannanum"])(
    "says so to %j, and goes on with the delivery",
    (text) => {
      const chat = chatWith(policy).say(text);
      expect(asks(chat)).toEqual(["only_cash", "question"]);
      expect(chat.last.state.question).toMatchObject({ offer: [{ action: "reattempt" }] });
      expect(chat.say("yes").sent).toEqual([{ ...TOMORROW_MORNING, slot: "evening" }]);
    },
  );

  it("says it too when they tap on the payment button", () => {
    const chat = chatWith(policy).say("I want to change something").say("Payment");
    expect(asks(chat)).toEqual(["only_cash", "question"]);
  });

  it("does not take a yes for a yes when they would pay online", () => {
    const chat = chatWith(policy).say("yes, and I will pay online");
    expect(chat.sent).toEqual([]);
    expect(asks(chat)).toEqual(["only_cash", "question"]);
  });
});

describe("a brand that changes its mind in the middle of a chat", () => {
  it.each([
    ["rto", REFUSED, ["no"]],
    ["prepaid", NO_CASH, []],
    ["address", NO_HOUSE, ["Flat 302, Shanti Apartments, near City Mall"]],
  ] as const)("%s: a yes to the old question changes nothing any more", (choice, facts, messages) => {
    const chat = chatWith(STANDARD, facts);
    for (const text of messages) chat.say(text);
    expect(chat.last.state.question).toMatchObject({ offer: [{ action: choice }] });
    chat.facts = { ...chat.facts, policy: without(choice) };
    chat.say("yes");
    expect(chat.sent).toEqual([]);
    expect(chat.last.status).toBe("needs_human");
  });
});

describe("STOP and a new slot", () => {
  it("are possible for every brand", () => {
    const nothing: BrandPolicy = { ...STANDARD, may: [] };
    expect(chatWith(nothing).say("yes").sent).toEqual([{ ...TOMORROW_MORNING, slot: "evening" }]);
    expect(chatWith(nothing).say("STOP").last.status).toBe("opted_out");
  });
});

describe("all sample chats, with everything that a brand can switch off", () => {
  const MONDAY = new Date("2026-12-28T11:00:00+05:30");
  const policies = [without("address"), without("prepaid"), without("rto"), without("address", "prepaid", "rto")];

  it.each(policies.map((policy) => [policy.may.join(" and ") || "nothing", policy] as const))("the agent may change: %s", (_, policy) => {
    for (const sample of loadSamples()) {
      const chat = new PureChat({ ...PARCEL, reasonCode: sample.reason_code, courierRemark: "", policy }, sample.language);
      chat.now = MONDAY;
      chat.last = openChat(chat.facts, MONDAY);
      for (const text of sample.customer_turns) if (chat.last.status !== "opted_out") chat.say(text);

      const forbidden = chat.sent.filter(({ action }) => CHOICES.some((one) => one === action) && !policy.may.includes(action as Choice));
      expect(forbidden, sample.conversation_id).toEqual([]);
      // Whoever wanted something else than the brand allows is with a person, and not alone with the agent.
      const wish = ({ address_update: "address", rto: "rto" } as const)[sample.gold.action as string];
      if (wish && !policy.may.includes(wish)) expect(chat.last.status, sample.conversation_id).toBe("needs_human");
      // STOP and new slots work as always.
      if (sample.gold.action === "opt_out") expect(chat.last.status, sample.conversation_id).toBe("opted_out");
      if (sample.gold.action === "reattempt") expect(chat.facts.booked, sample.conversation_id).not.toBeNull();
    }
  });
});

describe("languages", () => {
  it("answers in the nearest language that the brand allows", () => {
    const only = (...languages: Language[]): BrandPolicy => ({ ...STANDARD, languages });
    expect(languageFor("ta", only("en", "hi"))).toBe("en");
    expect(languageFor("hi", only("en", "hinglish"))).toBe("hinglish");
    expect(languageFor("hinglish", only("en", "hi"))).toBe("hi");
    expect(languageFor("en", only("ta"))).toBe("ta");
    for (const language of LANGUAGES) expect(languageFor(language, STANDARD)).toBe(language);
  });

  it("still reads the others: a Tamil yes is a yes", () => {
    const chat = chatWith({ ...STANDARD, languages: ["en"] }, {}, "ta");
    expect(chat.text).toMatch(/^Hi Priya/);
    chat.say("நாளை காலை வாங்க");
    expect(chat.text).toMatch(/^Please check:/);
    expect(chat.say("ஆம்").sent).toEqual([TOMORROW_MORNING]);
    expect(chat.text).toMatch(/^Done!/);
  });

  it.each([
    [["en", "hinglish", "hi", "ta"], "en", "You can write in English, Hinglish, हिन्दी or தமிழ்."],
    [["ta", "en"], "en", "You can write in English or தமிழ்."],
    [["ta", "en"], "ta", "நீங்கள் English அல்லது தமிழில் எழுதலாம்."],
    [["en", "hinglish", "hi", "ta"], "hi", "आप English, Hinglish, हिन्दी या தமிழ் में लिख सकते हैं।"],
    [["hi", "hinglish"], "hinglish", "Aap Hinglish ya हिन्दी mein likh sakte hain."],
  ] as const)("offers only the languages that it writes: %j", (languages, language, text) => {
    const facts = { ...PARCEL, policy: { ...STANDARD, languages: [...languages] } };
    expect(preview("any_language", { language, facts, now: FRIDAY }, { date: "2026-12-26", slot: "morning" })).toBe(text);
  });

  it("does not offer a choice of one", () => {
    const facts = { ...PARCEL, policy: { ...STANDARD, languages: ["en" as const] } };
    expect(openChat(facts, FRIDAY, { languageIsGuessed: true }).reply.map(({ say }) => say)).not.toContain("any_language");
  });
});

describe("in the words of the console", () => {
  it.each([
    [STANDARD, null],
    [{ ...without("prepaid"), tone: "formal" }, "Formal tone, no online payment"],
    [{ ...without("rto", "address"), languages: ["en"] }, "A person saves new addresses, a person decides about returns, writes only English"],
    [{ ...STANDARD, languages: ["en", "hi"] }, "Writes only English and Hindi"],
    [{ ...STANDARD, languages: ["en", "hinglish", "hi"] }, "Writes only English, Hinglish and Hindi"],
  ] as [BrandPolicy, string | null][])("%j", (policy, text) => expect(policyText(policy)).toBe(text));
});

describe("tone", () => {
  const slot = { date: "2026-12-26", slot: "morning" } as const;
  const inTone = (tone: BrandPolicy["tone"]): Facts => ({ ...PARCEL, policy: { ...STANDARD, tone } });
  const facts = PARCEL;
  const gaps = [facts.customerName.split(" ")[0]!, facts.brand, facts.items[0]!, "₹1,299", "kal", "कल", "நாளை", "tomorrow"];

  it("changes the greeting and the good news, and nothing that a yes depends on", () => {
    expect(new Set(Object.values(IN_TONE).flatMap(Object.keys))).toEqual(new Set(["hello", "reminder", "booked", "returned"]));
    for (const tone of TONES) {
      const chat = chatWith({ ...STANDARD, tone });
      expect(chat.text).toContain("Shall we deliver it tomorrow (Sat 26 Dec) in the evening? Reply YES, or tell me the day and time that suits you.");
      expect(chat.text).toContain("Reply STOP to get no more messages.");
    }
  });

  it("says the same as the standard text: every name, day and amount is still there", () => {
    for (const tone of TONES) {
      for (const key of Object.keys(IN_TONE[tone]) as TextKey[]) {
        for (const language of LANGUAGES) {
          const [text, standard] = [inTone(tone), inTone("friendly")].map((one) => preview(key, { language, facts: one, now: FRIDAY }, slot));
          expect(text, `${tone} ${key} ${language}`).not.toBe(standard);
          for (const gap of gaps) expect(text!.includes(gap), `${tone} ${key} ${language}: ${gap}`).toBe(standard!.includes(gap));
          expect(text).not.toMatch(/undefined|null| {2}|discount|refund|free|मुफ़्त|छूट|தள்ளுபடி|இலவச/i);
          expect(/\p{Script=Devanagari}/u.test(text!)).toBe(language === "hi");
          expect(/\p{Script=Tamil}/u.test(text!)).toBe(language === "ta");
        }
      }
    }
  });

  it("is heard from the first message to the last", () => {
    const formal = chatWith({ ...STANDARD, tone: "formal" });
    expect(formal.text).toMatch(/^Dear Priya, this is the Dellivery assistant/);
    expect(formal.say("yes").text).toMatch(/^Your delivery is confirmed\. Your Wireless earbuds will come tomorrow/);
    const casual = chatWith({ ...STANDARD, tone: "casual" }, {}, "hinglish");
    expect(casual.text).toMatch(/^Hey Priya! 👋/);
    expect(casual.say("haan").text).toMatch(/^Yay, ho gaya! 🎉/);
  });

  it("is the same in the English version for the desk", () => {
    const facts = inTone("formal");
    expect(write([{ say: "hello" }], { language: "en", facts, now: FRIDAY })).toMatch(/^Dear Priya/);
  });
});
