import { describe, expect, it } from "vitest";
import { LANGUAGES } from "@/agent/language";
import { read } from "@/agent/read";
import { QUICK_REPLIES } from "@/chat/quick-replies";

/** The desk sends these in languages it may not know. So nobody there would notice a mistake. */
describe.each(QUICK_REPLIES)("$label", ({ text }) => {
  it("is written in the right script", () => {
    const scripts = (words: string) => [/\p{Script=Latin}/u, /\p{Script=Devanagari}/u, /\p{Script=Tamil}/u].map((script) => script.test(words.replace(/Dellivery|landmark/g, "")));
    expect(scripts(text.en)).toEqual([true, false, false]);
    expect(scripts(text.hinglish)).toEqual([true, false, false]);
    expect(scripts(text.hi)).toEqual([false, true, false]);
    expect(scripts(text.ta)).toEqual([false, false, true]);
  });

  it.each(LANGUAGES)("promises no money in %s", (language) => expect(read(text[language]).says).not.toContain("discount"));
});
