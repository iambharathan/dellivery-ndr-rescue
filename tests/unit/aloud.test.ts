import { describe, expect, it } from "vitest";
import { aloud, menuFor, type Key, type Menu } from "@/agent/aloud";
import { answersFor } from "@/agent/answers";
import { pickUp } from "@/agent/decide";
import { LANGUAGES, type Language } from "@/agent/language";
import { askedPart, type Facts } from "@/agent/state";
import { addDays } from "@/lib/ist";
import { PureChat } from "../support/pure-chat";

/** The same agent on the phone: what it says must sound right, and every key must do what we say it does. */

/** A phone call without a phone. */
class PureCall {
  readonly chat: PureChat;
  constructor(facts: Partial<Facts>, language: Language, before?: (chat: PureChat) => void) {
    this.chat = new PureChat(facts, language);
    before?.(this.chat);
    const { last, facts: known, now } = this.chat;
    this.chat.last = pickUp({ ...last, facts: known, now });
  }
  get menu(): Menu | null {
    return menuFor(this.chat.last.state.question, this.chat.language, this.chat.now);
  }
  heard(language = this.chat.language) {
    return aloud(this.chat.last, { language, facts: this.chat.facts, now: this.chat.now });
  }
  /** "21" is first 2, then 1. */
  press(keys: string): this {
    let menu = this.menu;
    for (const pressed of keys) {
      const key = menu?.keys.find(({ key }) => key === pressed);
      if (!key) throw new Error(`There is no key ${pressed}`);
      if (key.says) this.chat.say(key.says);
      menu = key.then ?? null;
    }
    return this;
  }
}

/** Every way to answer a menu, for example "1", "2", "9", "7", or "13" for the first day and the third time. */
const allKeys = (menu: Menu): string[] => menu.keys.flatMap((key) => (key.then ? allKeys(key.then).map((next) => key.key + next) : [key.key]));
const leaves = (keys: Key[]): string[] => keys.flatMap(({ says, then }) => (then ? leaves(then.keys) : [says!]));

const REASONS: Partial<Facts>[] = [
  {},
  { reasonCode: "CUSTOMER_REFUSED", courierRemark: "Customer refused" },
  { reasonCode: "COD_NOT_READY", courierRemark: "Cash not ready" },
  { reasonCode: "FUTURE_DELIVERY_REQUESTED", courierRemark: "Asked for a later day" },
  { reasonCode: "ADDRESS_ISSUE", courierRemark: "Landmark missing" },
  { reasonCode: "ADDRESS_ISSUE", courierRemark: "Address incomplete" },
];

/** All calls that a customer can make with at most three answers. */
function* everyCall(language: Language): Generator<{ path: string; call: PureCall }> {
  for (const facts of REASONS) {
    const visit = function* (path: string[]): Generator<{ path: string; call: PureCall }> {
      const call = path.reduce((so, keys) => so.press(keys), new PureCall(facts, language));
      yield { path: `${facts.courierRemark ?? "Not reachable"} ${path.join(",")}`, call };
      if (path.length < 3 && call.menu) for (const keys of allKeys(call.menu)) yield* visit([...path, keys]);
    };
    yield* visit([]);
  }
}

describe.each(LANGUAGES.map((language) => [language] as [Language]))("on the phone, in %s", (language) => {
  const calls = [...everyCall(language)];

  it("understands every key, and only a goodbye has none", () => {
    expect(calls.length).toBeGreaterThan(80);
    for (const { path, call } of calls) {
      expect(call.chat.last.rule, path).not.toBe("not understood");
      expect(call.chat.language, path).toBe(language);
      const { question } = call.chat.last.state;
      expect(call.menu === null, path).toBe(question === null || askedPart(question) !== null);
    }
  });

  it("sounds like a sentence: no signs, no links, and nothing about typing where keys can answer", () => {
    const typing = { en: /reply|write|type|send me/i, hinglish: /likh|bhejiye/i, hi: /लिख|भेजिए/, ta: /எழுது|அனுப்புங்கள்/ }[language];
    for (const { path, call } of calls) {
      const { text, voice } = call.heard();
      for (const words of [text, voice, call.menu?.voice ?? ""]) {
        expect(words, path).not.toMatch(/[₹()\n•]|https?:|\p{Extended_Pictographic}|undefined|null| {2}|[,:] ?[.?!।,]|[a-z]\d{6}/u);
      }
      expect(text, path).toMatch(/[.?!।]$/);
      if (call.menu) expect(text + call.menu.voice, path).not.toMatch(typing);
    }
  });

  it("reads Hinglish aloud from the Hindi text, and everything else as it is written", () => {
    for (const { path, call } of calls) {
      const { text, voice } = call.heard();
      expect(voice, path).toBe(language === "hinglish" ? call.heard("hi").text : text);
      if (language === "hinglish" || language === "hi") expect(call.menu?.voice ?? "के लिए", path).toMatch(/^[^a-z]*के लिए/i);
    }
  });

  it("books our offer with one key, and another time with three", () => {
    expect(new PureCall({}, language).press("1").chat.sent).toEqual([{ action: "reattempt", date: "2026-12-26", slot: "evening" }]);
    // Another time. Monday is the second day, because nobody delivers on Sundays. Then the first time of day.
    const call = new PureCall({}, language).press("2").press("21");
    expect(call.chat.sent).toEqual([]);
    expect(call.press("1").chat.sent).toEqual([{ action: "reattempt", date: "2026-12-28", slot: "morning" }]);
    expect(call.menu).toBeNull();
  });

  it("never needs more than four keys for the days, and leaves out none, all year round", () => {
    for (let ahead = 0; ahead < 366; ahead += 1) {
      const now = new Date(`${addDays("2026-12-25", ahead)}T14:00:00+05:30`);
      const { keys } = menuFor({ ask: "day" }, language, now)!;
      const days = keys.slice(0, -2);
      expect(days.length).toBeLessThanOrEqual(4);
      expect(leaves(days)).toEqual(answersFor({ ask: "day" }, language, now).flatMap(({ answers }) => answers.map(({ says }) => says)));
      expect(keys.slice(-2).map(({ key }) => key)).toEqual(["9", "7"]);
    }
  });

  it("gives the chat to a person with 9", () => {
    for (const facts of REASONS.slice(0, 4)) {
      const { last } = new PureCall(facts, language).press("9").chat;
      expect(last).toMatchObject({ rule: "customer wants a person", status: "needs_human", changes: [] });
    }
  });

  it("stops for good with 7, and hangs up", () => {
    for (const before of ["", "2"]) {
      const call = new PureCall({}, language);
      if (before) call.press(before);
      call.press("7");
      expect(call.chat.last).toMatchObject({ rule: "customer said STOP", status: "opted_out" });
      expect(call.chat.sent).toEqual([{ action: "opt_out" }]);
      expect(call.menu).toBeNull();
    }
  });
});

describe("what the agent says on the phone", () => {
  it("says first who is calling, and that it is a machine", () => {
    const call = new PureCall({}, "en");
    expect(call.heard().text).toBe(
      "Hello Priya, this is an automatic call from Dellivery, about your boAt order. Shall we deliver it tomorrow, Saturday 26 December, in the evening?",
    );
    expect(call.menu!.voice).toBe(
      "For yes, press 1. For another time, press 2. To talk to a person, press 9. To get no more messages, press 7.",
    );
    expect(call.press("1").heard().text).toBe(
      "Done! Your Wireless earbuds will come tomorrow, Saturday 26 December, in the evening. Please keep 1299 rupees in cash ready. Thank you, and goodbye.",
    );
  });

  it("does not read out a link", () => {
    const call = new PureCall({ reasonCode: "COD_NOT_READY", courierRemark: "Cash not ready" }, "en").press("1");
    expect(call.heard().text).toContain("You can pay 1299 rupees online here: the link is in our chat. Shall we deliver it");
  });

  it("reads a pincode digit by digit, and names the time of day last", () => {
    const type = (chat: PureChat) => chat.say("Flat 302, Shanti Apartments, MG Road, near City Mall, Pune 411021");
    const call = new PureCall({ reasonCode: "ADDRESS_ISSUE", courierRemark: "Address incomplete" }, "en", type);
    expect(call.heard().text).toContain("Address: Flat 302, Shanti Apartments, MG Road, near City Mall, Pune 4 1 1 0 2 1. Is this correct?");
  });

  it("asks for an address in the chat, because nobody can press one", () => {
    const call = new PureCall({ reasonCode: "ADDRESS_ISSUE", courierRemark: "Address incomplete" }, "en");
    expect(call.heard().text).toMatch(/Please write the answer in our chat\. Thank you, and goodbye\.$/);
    expect(call.menu).toBeNull();
  });

  it("does not offer a slot that is over by the time they pick up", () => {
    const call = new PureCall({}, "en", (chat) => {
      chat.now = new Date("2026-12-26T21:05:00+05:30");
    });
    expect(call.heard().text).toContain("Shall we deliver it on Monday 28 December in the evening?");
  });
});
