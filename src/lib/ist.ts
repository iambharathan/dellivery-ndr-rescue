/**
 * Delivery dates are Indian calendar dates, whatever timezone the server runs in.
 * India has one timezone and no daylight saving, so a fixed offset is exact.
 * A date is always a "YYYY-MM-DD" string, which is also what the TMS expects.
 */
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function istDate(at: Date = new Date()): string {
  return new Date(at.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** The hour of the day in India, 0 to 23. */
export function istHour(at: Date = new Date()): number {
  return new Date(at.getTime() + IST_OFFSET_MS).getUTCHours();
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 is Sunday. */
export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function isSunday(date: string): boolean {
  return weekdayOf(date) === 0;
}

/** "2026-12-26" becomes "Sat 26 Dec". */
export function shortDay(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replace(",", "");
}

/** The time of day in India: "15:04:09". */
export function istTime(at: Date): string {
  return new Date(at.getTime() + IST_OFFSET_MS).toISOString().slice(11, 19);
}
