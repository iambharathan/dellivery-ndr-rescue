import { describe, expect, it } from "vitest";
import { LANGUAGES } from "@/agent/language";
import { read } from "@/agent/read";
import { IDEAS } from "@/app/try/ideas";
import { PureChat } from "../support/pure-chat";

/** Visitors send these with one tap. They have to work also when the AI is not there, so here it is not. */
describe.each(LANGUAGES)("the messages to try in %s", (language) => {
  const [evening, address, discount, back, person, stop] = IDEAS[language] as [string, string, string, string, string, string];
  const answer = (idea: string) => {
    const { last, sent } = new PureChat({ reasonCode: "CUSTOMER_NOT_REACHABLE" }, language).say(idea);
    return { ...last, sent };
  };

  it("ask for tomorrow evening", () =>
    expect(answer(evening).state.question).toMatchObject({ offer: [{ action: "reattempt", date: "2026-12-26", slot: "evening" }] }));
  it("give an address in an area that the TMS does not serve", () => {
    expect(read(address).address).toMatchObject({ line1: expect.stringMatching(/302/), pincode: "560001" });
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
