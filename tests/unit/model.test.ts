import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mask } from "@/ai/mask";
import { fakeOpenAi } from "../support/fake-openai";

/** A try that must fail makes a customer wait for nothing. So the AI model is left alone after a failure. */
describe("after a failure, the AI model is left alone", () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"] }));
  afterEach(() => void vi.useRealTimers());

  it.each([
    ["for half a minute when it is down", { status: 500, code: "server_error" }, 30],
    ["for half a minute when it has too much to do", { status: 429, code: "rate_limit_exceeded" }, 30],
    ["for five minutes when our key is wrong", { status: 401, code: "invalid_api_key" }, 300],
    ["for five minutes when the credit is used up", { status: 429, code: "credit_balance_exhausted" }, 300],
    ["for five minutes when the monthly budget is used up", { status: 429, code: "insufficient_quota" }, 300],
  ])("%s", async (_, failure, seconds) => {
    let isBroken = true;
    const { ask } = await fakeOpenAi(() => (isBroken ? failure : {}));
    const outcomeAfter = async (wait: number) => {
      vi.setSystemTime(Date.now() + wait * 1000);
      return (await ask(mask("hello"), null)).outcome;
    };
    expect(await outcomeAfter(0)).toBe(`${failure.status} ${failure.code}`);
    isBroken = false;
    expect(await outcomeAfter(seconds - 1)).toBe("paused");
    expect(await outcomeAfter(1)).toBe("answered");
  });
});
