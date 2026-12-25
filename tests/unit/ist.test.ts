import { describe, expect, it } from "vitest";
import { addDays, isSunday, istDate, shortDay } from "@/lib/ist";

describe("Indian dates", () => {
  it("changes day at midnight in India, not in London", () => {
    expect(istDate(new Date("2026-12-24T18:29:59Z"))).toBe("2026-12-24"); // 23:59:59 in India
    expect(istDate(new Date("2026-12-24T18:30:00Z"))).toBe("2026-12-25"); // 00:00:00 in India
  });

  it("adds days across months, years and leap days", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-12-24", 0)).toBe("2026-12-24");
  });

  it("knows Sundays, and names days the way people do", () => {
    expect(isSunday("2026-12-27")).toBe(true);
    expect(isSunday("2026-12-26")).toBe(false);
    expect(shortDay("2026-12-26")).toBe("Sat 26 Dec");
  });
});
