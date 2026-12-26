import { describe, expect, it } from "vitest";
import { read } from "@/agent/read";
import { NO_YES, YES } from "../../evals/yes-or-not";
import { PureChat } from "../support/pure-chat";

/** The four things that a "yes" can set in motion. In each chat the agent has just asked for it. */
const OFFERS: [string, () => PureChat][] = [
  ["the slot we offer", () => new PureChat()],
  ["the address they gave", () => new PureChat({ reasonCode: "ADDRESS_ISSUE" }).say("Flat 9, Green Park, MG Road, near City Mall, Pune 411015")],
  ["paying online", () => new PureChat().say("I want to pay online")],
  ["sending it back", () => new PureChat().say("I don't want it, cancel the order")],
];
const changesAfter = (chat: PureChat, ...texts: string[]) => texts.reduce((c, text) => c.say(text), chat).sent.length;

describe.each(OFFERS)("when we have asked about %s", (_, asked) => {
  it("a plain yes is enough", () => {
    expect(changesAfter(asked())).toBe(0);
    expect(changesAfter(asked(), "yes")).toBe(1);
  });

  it.each(Object.entries(NO_YES))("nothing changes when a customer %s", (_kind, sentences) => {
    expect(sentences.filter((text) => changesAfter(asked(), text) > 0)).toEqual([]);
  });

  // "Ok, I see" said twice is a yes: see `isClear` in decide.ts. A question never is.
  it.each(["asks something", "answers later, or somebody else will"])("nothing changes when a customer %s, not even if they say it twice", (kind) => {
    expect(NO_YES[kind]!.filter((text) => changesAfter(asked(), text, text) > 0)).toEqual([]);
  });
});

describe("514 ways to say yes", () => {
  it("are understood at once, but for a few that we ask again on purpose", () => {
    const missed = Object.values(YES).flat().filter((text) => changesAfter(new PureChat(), text) === 0);
    // "Fix it" is also "repair it", "the same" as what?, and எஸ் is also the letter S in "ஆர். எஸ். புரம்".
    expect(missed).toEqual(["True", "Wahi", "Fix", "Fix karo", "वही", "அதே தான்", "எஸ்", "ஆமா அது போதும்"]);
  });
});

describe("a polite \"na\" at the end is no no", () => {
  it.each([
    ["theek hai na", ["yes"]],
    ["kar do na bhai", ["yes"]],
    ["bhej do na please", ["deliver"]],
    ["ठीक है ना", ["yes"]],
    ["na", ["no"]],
    ["na bhai", ["no"]],
    ["mat bhejo na", ["return"]],
  ])("%s", (text, says) => {
    expect(read(text).says).toEqual(says);
  });

  it("but \"yes or no\" is neither", () => {
    expect(changesAfter(new PureChat(), "haan ya na")).toBe(0);
  });
});

describe("a word like \"correct\" or \"done\" is not always a yes", () => {
  it.each([
    "correct the address",
    "please correct my address",
    "fix my address",
    "address update kar do",
    "address theek karo",
    "address sahi kar do",
    "pata theek kar dijiye",
    "address correct karo",
    "पता ठीक करो",
    "அட்ரஸ் சரி பண்ணுங்க",
  ])("%s: the address has to be changed", (text) => {
    const { says } = read(text);
    expect(says).toContain("address_wrong");
    expect(says).not.toContain("yes");
    expect(says).not.toContain("address_ok");
  });

  it.each(["I'm done with this", "i am done with you people", "I am done with your service", "I'm done"])("%s: they are angry", (text) => {
    expect(read(text).says).not.toContain("yes");
  });

  it.each(["address theek hai", "address theek h", "address sahi hai kar do", "address sahi hai na", "पता सही है"])("%s: the address is right", (text) => {
    expect(read(text).says).toContain("address_ok");
  });

  it.each(["is my address right", "address correct?", "address sahi hai kya", "அட்ரஸ் சரியா"])("%s: they ask, and we do not know that it is right", (text) => {
    expect(read(text).says).toEqual(["question"]);
  });

  // The comma decides: "ok, do it" and "put it right" are the same words.
  it.each([
    ["theek, kar do", "theek kar do"],
    ["sahi hai, kar do", "sahi kar do"],
    ["சரி, பண்ணுங்க", "சரி பண்ணுங்க"],
  ])("%s is a yes, and %s is not", (yes, putItRight) => {
    expect(changesAfter(new PureChat(), yes)).toBe(1);
    expect(changesAfter(new PureChat(), putItRight)).toBe(0);
    expect(read(putItRight).unread.join(" ")).toBe(putItRight);
  });

  it("a yes with a question behind it is still a yes", () => {
    expect(changesAfter(new PureChat(), "Yes, that's what I want")).toBe(1);
    expect(read("ok, when you come please call me").says).toContain("yes");
    expect(changesAfter(new PureChat(), "Yes. What should I keep ready?")).toBe(0); // Asked once more, with an answer ...
    expect(changesAfter(new PureChat(), "Yes. What should I keep ready?", "yes")).toBe(1);
  });
});
