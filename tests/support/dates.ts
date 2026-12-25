import { addDays, isSunday, istDate } from "@/lib/ist";

/** The next `count` dates the TMS accepts, whatever day the tests run on. */
export function deliveryDates(count = 2): string[] {
  const today = istDate();
  return [0, 1, 2, 3]
    .map((days) => addDays(today, days))
    .filter((date) => !isSunday(date))
    .slice(0, count);
}

export function nextSunday(): string {
  const today = istDate();
  return [0, 1, 2, 3, 4, 5, 6].map((days) => addDays(today, days)).find(isSunday)!;
}
