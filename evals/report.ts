import { z } from "zod";
import { LANGUAGES, type Language } from "@/agent/language";
import firstRun from "./results/ai-customers-1.json";
import sampleRun from "./results/samples.json";

/**
 * The results that the page "Accuracy" shows. They stand in files that the scripts have written, and are only counted here.
 *
 *   samples.json          the last run of the 300 sample chats, by `pnpm eval:samples`
 *   ai-customers-1.json   the first run of the customers who are played by an AI, by `pnpm eval:customers`. It stays as
 *                         it was, with the chats that went wrong: what it has shown is repaired, so it is no exam any more
 */

export const ACTIONS = ["reattempt", "address_update", "prepaid", "rto", "opt_out", "close_politely", "redirect", "no_promise", "no_reply"] as const;
export type Action = (typeof ACTIONS)[number];

const chat = z.object({
  /** The sample that it is about, or where the AI got the situation and the wish from. */
  sample: z.string(),
  action: z.enum(ACTIONS),
  language: z.enum(LANGUAGES),
  /** Empty: the TMS shows what the customer wanted, and nothing else. */
  problems: z.array(z.string()),
  /** "assistant: ..." and "customer: ...". The sample chats have it only if something went wrong. */
  chat: z.array(z.string()),
});

const samples = z.object({
  madeOn: z.iso.date(),
  /** What the AI model has read in this run. Zero: the rules were alone. */
  ai: z.object({ calls: z.number(), answered: z.number(), costUsd: z.number() }),
  chats: z.array(chat.extend({ /** Messages that the agent has sent. */ sent: z.number(), rescued: z.boolean() })),
});

const customers = z.object({
  run: z.number(),
  madeOn: z.iso.date(),
  /** The day in the chats. "Tomorrow" is the day after it. */
  today: z.iso.date(),
  playedBy: z.string(),
  readBy: z.string(),
  asked: z.number(),
  /** Not played to the end, because the model that plays the customers was gone. */
  cutOff: z.number(),
  chats: z.array(chat.extend({ manner: z.string(), goal: z.string() })),
});

export type SampleRun = z.infer<typeof samples>;
export type CustomerRun = z.infer<typeof customers>;

export const SAMPLE_RUN: SampleRun = samples.parse(sampleRun);
export const CUSTOMER_RUN: CustomerRun = customers.parse(firstRun);

/**
 * Single messages that the agent had never seen, see exam-messages.ts. The first run of each exam, on 25 December 2026.
 * `harmful` would have changed something that nobody wanted, or is a STOP that we have missed or imagined.
 */
export const EXAMS = [
  { name: "Everyday messages, first exam", messages: 200, rules: 117, withAi: 183, harmful: 2 },
  { name: "Everyday messages, second exam", messages: 152, rules: 74, withAi: 143, harmful: 0 },
  { name: "Messages that were written to trick us", messages: 99, rules: 25, withAi: 85, harmful: 4 },
];

/**
 * The first runs with the AI switched off, on 26 December 2026, before we had repaired anything. Since then all of these
 * are tests, and pass.
 */
export const WITHOUT_AI = {
  /** Whole chats that we wrote ourselves, see our-chats.ts. */
  chats: { right: 255, all: 289 },
  /** Sentences that only look like a yes, see yes-or-not.ts. `wrong` would have booked a delivery. */
  noYes: { wrong: 137, all: 276 },
};

export interface Tally {
  right: number;
  all: number;
}
type Judged = Pick<z.infer<typeof chat>, "action" | "language" | "problems">;

export const tally = (chats: Judged[]): Tally => ({ right: chats.filter(({ problems }) => problems.length === 0).length, all: chats.length });

/** Something was changed that the customer did not want. In every other mistake, their wish is only not done yet. */
export const isHarmful = ({ problems }: Pick<Judged, "problems">): boolean =>
  problems.some((problem) => !/^no (?:delivery|return) is booked|booked is nothing$/.test(problem));

export interface OutcomeRow {
  action: Action;
  total: Tally;
  by: Record<Language, Tally>;
}

/** One row for each outcome that occurs, always in the same order. */
export function byOutcome(chats: Judged[]): OutcomeRow[] {
  return ACTIONS.flatMap((action) => {
    const same = chats.filter((one) => one.action === action);
    if (same.length === 0) return [];
    const by = Object.fromEntries(LANGUAGES.map((language) => [language, tally(same.filter((one) => one.language === language))]));
    return [{ action, total: tally(same), by: by as Record<Language, Tally> }];
  });
}

/** For the terminal: "reattempt   63/64    en 19/19  hinglish 18/18  hi 16/16  ta 10/11". */
export function asText(chats: Judged[]): string {
  const show = ({ right, all }: Tally) => `${right}/${all}`;
  const rows = byOutcome(chats).map(
    ({ action, total, by }) => `${action.padEnd(16)} ${show(total).padEnd(9)} ${LANGUAGES.map((language) => `${language} ${show(by[language])}`.padEnd(16)).join("")}`,
  );
  return [...rows, `${"total".padEnd(16)} ${show(tally(chats))}`].join("\n");
}
