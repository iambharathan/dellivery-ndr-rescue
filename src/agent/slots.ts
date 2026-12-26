import { addDays, istDate, istHour, isSunday, weekdayOf } from "@/lib/ist";
import { SLOTS, type Slot } from "@/tms/types";
import type { DayRef } from "./reading";

/**
 * Turns "kal shaam" into a date and a slot the TMS will accept.
 *
 * The rules come from the brief: today to 3 days ahead, never on a Sunday. The TMS also accepts a
 * slot that is already over ("this morning" at 11 PM), so we check that ourselves.
 */

export const LAST_DAY_AHEAD = 3;

/** A date with its month, up to this many days ago, is a day that is over. */
const JUST_OVER = 30;

/** The IST hour at which each slot is over. Our own assumption: neither the brief nor the TMS says. */
const SLOT_ENDS: Record<Slot, number> = { morning: 12, afternoon: 17, evening: 21 };

export interface DeliverySlot {
  date: string;
  slot: Slot;
}

/** What does not suit the customer: a day, a time of day, or one time on one day. */
export interface RefusedTime {
  date: string | null;
  slot: Slot | null;
}

export type SlotProblem = "sunday" | "too_far" | "over";

/** The calendar date the customer means, seen from today. */
export function toDate(day: DayRef, now: Date): string {
  const today = istDate(now);
  switch (day.kind) {
    case "in_days":
      return addDays(today, day.days);
    case "weekday":
      // "Friday" on a Friday means today: the next one is too far away to book.
      return addDays(today, (day.weekday - weekdayOf(today) + 7) % 7);
    case "date": {
      // The next date that fits: "2 Jan" in December is next year, "3rd" on the 28th is next month.
      // But "25 December" on the 26th is over, and not a year away.
      for (let ahead = day.month === null ? 0 : -JUST_OVER; ahead <= 366; ahead++) {
        const date = addDays(today, ahead);
        const [, month, dayOfMonth] = date.split("-").map(Number);
        if (dayOfMonth === day.day && (day.month === null || month === day.month)) return date;
      }
      return addDays(today, LAST_DAY_AHEAD + 1);
    }
    case "later":
      return addDays(today, LAST_DAY_AHEAD + 1);
  }
}

/** Why this slot cannot be booked, or null when it can. */
export function slotProblem({ date, slot }: DeliverySlot, now: Date): SlotProblem | null {
  const today = istDate(now);
  if (date > addDays(today, LAST_DAY_AHEAD)) return "too_far";
  if (date < today || (date === today && istHour(now) >= SLOT_ENDS[slot])) return "over";
  if (isSunday(date)) return "sunday";
  return null;
}

/** The slot we suggest when the customer has not named one: the next delivery day, in the morning. */
export function suggestSlot(now: Date, slot: Slot = "morning", refused?: RefusedTime[]): DeliverySlot {
  const open = slotsToOffer(now, refused);
  return open.find((one) => one.slot === slot) ?? open[0]!;
}

/**
 * The slot to suggest after nobody was home: another time of day than the one that just failed.
 * Someone who was out at 11 in the morning is more likely to be home in the evening.
 */
export function otherSlotThan(failedAt: Date): Slot {
  return istHour(failedAt) < SLOT_ENDS.afternoon ? "evening" : "morning";
}

/** The bookable slot closest to one that cannot be booked. */
export function nearestSlot(wanted: DeliverySlot, now: Date, refused?: RefusedTime[]): DeliverySlot {
  const today = istDate(now);
  const suits = (slot: DeliverySlot) => !isRefused(slot, refused);
  if (slotProblem(wanted, now) === "over") {
    const openToday = SLOTS.map((slot) => ({ date: today, slot })).filter((s) => slotProblem(s, now) === null);
    // Wanted for today: take what is left of today. An offer from an earlier day: the same time of day,
    // today if that slot has not begun yet. (The first open one is running already.)
    const best = wanted.date === today ? openToday.find(suits) : openToday.slice(1).find((s) => s.slot === wanted.slot && suits(s));
    return best ?? suggestSlot(now, wanted.slot, refused);
  }
  const all = deliveryDays(now);
  const suitable = all.filter((date) => suits({ date, slot: wanted.slot }));
  const days = suitable.length > 0 ? suitable : all;
  return { date: days.find((date) => date >= wanted.date) ?? days.at(-1)!, slot: wanted.slot };
}

/** The slot for "any time": the first one that is still open on that day. */
export function firstOpenSlot(date: string, now: Date, refused?: RefusedTime[]): Slot {
  const open = SLOTS.filter((slot) => slotProblem({ date, slot }, now) !== "over");
  return open.find((slot) => !isRefused({ date, slot }, refused)) ?? open[0] ?? "evening";
}

export function isRefused({ date, slot }: DeliverySlot, refused: RefusedTime[] = []): boolean {
  return refused.some((time) => (time.date ?? date) === date && (time.slot ?? slot) === slot);
}

/** What we can propose, without the times that they have refused. If nothing is left, all of them: they may change their mind. */
export function slotsToOffer(now: Date, refused?: RefusedTime[]): DeliverySlot[] {
  const all = daysToOffer(now).flatMap((date) => SLOTS.map((slot) => ({ date, slot })));
  const left = all.filter((slot) => !isRefused(slot, refused));
  return left.length > 0 ? left : all;
}

/** They have refused every time that we can propose. */
export function nothingSuits(now: Date, refused?: RefusedTime[]): boolean {
  return slotsToOffer(now, refused).every((slot) => isRefused(slot, refused));
}

/** The days we name ourselves. Today the courier may be on the road already, so we take it only when the customer asks. */
export function daysToOffer(now: Date): string[] {
  return deliveryDays(now).filter((date) => date > istDate(now));
}

/** Today to 3 days ahead, without Sundays. */
export function deliveryDays(now: Date): string[] {
  const today = istDate(now);
  return Array.from({ length: LAST_DAY_AHEAD + 1 }, (_, ahead) => addDays(today, ahead)).filter((d) => !isSunday(d));
}
