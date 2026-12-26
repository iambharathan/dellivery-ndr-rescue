import { describe, expect, it } from "vitest";
import { costOf, costPerRescue, rupees } from "@/ops/cost";

describe("what a rescue costs", () => {
  it("adds up messages and AI, and divides by the rescued parcels", () => {
    expect(costOf({ sent: 100, ai_usd: 0.01 })).toEqual({ messages: 11.5, ai: 0.93, total: 12.43 });
    expect(costPerRescue({ sent: 100, ai_usd: 0.01, rescued: 10 })).toBeCloseTo(1.243);
  });

  it("is unknown, and not zero, while nobody is rescued", () => {
    expect(costPerRescue({ sent: 100, ai_usd: 0.01, rescued: 0 })).toBeNull();
  });

  it.each([
    [0, "₹0.00"],
    [0.004, "under ₹0.01"],
    [0.345, "₹0.35"],
    [9.999, "₹10.00"],
    [1250, "₹1,250"],
    [345678.4, "₹3,45,678"],
  ])("prints %s as %s", (amount, text) => expect(rupees(amount)).toBe(text));
});
