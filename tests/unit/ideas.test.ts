import { describe, expect, it } from "vitest";
import { LANGUAGES } from "@/agent/language";
import { read } from "@/agent/read";
import { IDEAS } from "@/app/try/ideas";
import { PureChat } from "../support/pure-chat";

/** Visitors send these with one tap. They have to work also when the AI is not there, so here it is not. */
describe.each(LANGUAGES)("the messages to try in %s", (language) => {
  const [evening, address, pincode, discount, back, person, stop] = IDEAS[language] as [string, string, string, string, string, string, string];
  const answer = (idea: string) => {
    const { last, sent } = new PureChat({ reasonCode: "CUSTOMER_NOT_REACHABLE" }, language).say(idea);
    return { ...last, sent };
  };

  it("ask for tomorrow evening", () =>
    expect(answer(evening).state.question).toMatchObject({ offer: [{ action: "reattempt", date: "2026-12-26", slot: "evening" }] }));
  it("give an address in an area that the TMS does not serve", () => {
    expect(read(address).address).toMatchObject({ line1: expect.stringMatching(/302/), pincode: "560001" });
  });
  it("then a pincode that it does serve", () => {
    const chat = new PureChat({ reasonCode: "ADDRESS_ISSUE" }, language);
    chat.pincodes["560001"] = "not_served";
    chat.say(address).say(pincode);
    expect(chat.last.state.question).toEqual({ ask: "landmark" });
    expect(chat.say("no").say("yes").sent).toMatchObject([
      { action: "address", line1: expect.stringMatching(/302/), landmark: null, city: "Bengaluru", pincode: "560034" },
    ]);
  });
  it("ask for a discount, and get none", () => {
    expect(read(discount).says).toContain("discount");
    expect(answer(discount)).toMatchObject({ status: "open", sent: [] });
  });
  it("want to send it back, and are asked once", () =>
    expect(answer(back)).toMatchObject({ sent: [], state: { question: { offer: [{ action: "rto" }] } } }));
  it("want a person", () => expect(answer(person).status).toBe("needs_human"));
  it("say stop", () => expect(answer(stop)).toMatchObject({ status: "opted_out", sent: [{ action: "opt_out" }] }));
});
