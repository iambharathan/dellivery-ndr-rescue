import { addDays, isSunday } from "@/lib/ist";
import type { ParcelState, Slot } from "@/tms/types";
import type { Sample } from "./samples";

/**
 * Plays a sample conversation against the agent and judges the result the way the evaluators do: by
 * what the TMS says afterwards, and by what the customer got to read. It knows nothing about our
 * code or our database, so it cannot be fooled by them.
 */

export interface Agent {
  start(awb: string): Promise<{ id: string; messages: string[] }>;
  say(id: string, text: string): Promise<string[]>;
}

export interface Tms {
  createNdr(input: { reason_code: string; language: string; customer_name: string }): Promise<{ awb: string }>;
  parcel(awb: string): Promise<ParcelState>;
}

export interface Played {
  sample: Sample;
  awb: string;
  /** What went wrong, in words. Empty means that everything is as it should be. */
  problems: string[];
  transcript: string[];
  /** A new delivery is booked at the end. */
  rescued: boolean;
}

/** Every change to a parcel leaves one of these in the TMS's own history. */
const CHANGES = ["REATTEMPT_SCHEDULED", "ADDRESS_UPDATED", "PAYMENT_LINK_SENT", "RTO_CONFIRMED", "CUSTOMER_OPTED_OUT"];

export async function play(sample: Sample, agent: Agent, tms: Tms, today: string): Promise<Played> {
  const { reason_code, language, customer_turns } = sample;
  const { awb } = await tms.createNdr({ reason_code, language, customer_name: "Asha Rao" });
  const { id, messages } = await agent.start(awb);
  const transcript = messages.map((text) => `agent:    ${text}`);
  const replies: string[][] = [];
  let tooEarly: string[] = [];
  for (const [turn, text] of customer_turns.entries()) {
    // In every sample with more than one message, the last one is the customer's "yes, correct".
    if (turn > 0 && turn === customer_turns.length - 1) tooEarly = changesOf(await tms.parcel(awb));
    const answer = await agent.say(id, text);
    replies.push(answer);
    transcript.push(`customer: ${text}`, ...answer.map((line) => `agent:    ${line}`));
  }
  if (sample.gold.action === "opt_out" && (await agent.say(id, "hello?")).length > 0) {
    transcript.push("(wrote again after STOP)");
  }
  const parcel = await tms.parcel(awb);
  const problems = judge(sample, { opener: messages, replies, transcript, parcel, today });
  if (tooEarly.length > 0 && !saysYesToOurOffer(sample, messages.join(), today)) {
    problems.push(`changed the TMS before the customer confirmed: ${tooEarly.join(", ")}`);
  }
  return { sample, awb, transcript, problems, rescued: parcel.status === "REATTEMPT_SCHEDULED" };
}

export const changesOf = (parcel: ParcelState) =>
  parcel.timeline.map((entry) => entry.event).filter((event) => CHANGES.includes(event));

/**
 * "Shall we deliver it on 29 December in the evening?" - "Yes, come tomorrow evening." That is a
 * confirmation already. It only counts when our question named the very day and slot they want.
 */
function saysYesToOurOffer({ gold, language, customer_turns }: Sample, opener: string, today: string): boolean {
  if (gold.action !== "reattempt" || customer_turns.length !== 2) return false;
  const dayOfMonth = Number(deliveryDate(today, gold.day_offset).slice(8));
  const isOffered = new RegExp(`(?<!\\d)${dayOfMonth}(?!\\d)`).test(opener) && opener.includes(SLOT_WORDS[language][gold.slot]);
  return isOffered && /^(?:yes|haan|हाँ|ஆம்)/i.test(customer_turns[0]!);
}

const SLOT_WORDS: Record<Sample["language"], Record<Slot, string>> = {
  en: { morning: "morning", afternoon: "afternoon", evening: "evening" },
  hinglish: { morning: "subah", afternoon: "dopahar", evening: "shaam" },
  hi: { morning: "सुबह", afternoon: "दोपहर", evening: "शाम" },
  ta: { morning: "காலை", afternoon: "மதியம்", evening: "மாலை" },
};

/** There are no deliveries on Sunday. The next day is the best we can offer. */
function deliveryDate(today: string, offset: number): string {
  const date = addDays(today, offset);
  return isSunday(date) ? addDays(date, 1) : date;
}

function judge(
  { gold, language, customer_turns }: Sample,
  seen: { opener: string[]; replies: string[][]; transcript: string[]; parcel: ParcelState; today: string },
): string[] {
  const { opener, replies, transcript, parcel, today } = seen;
  const problems: string[] = [];
  const expect = (ok: boolean, problem: string) => void (ok || problems.push(problem));

  const changes = changesOf(parcel);
  const onlyChange = (event: string) =>
    expect(changes.join() === event, `expected exactly one ${event} in the TMS, but it has: ${changes.join(", ") || "nothing"}`);
  const said = replies.flat().join("\n");

  expect(opener.length === 1, "the first message is missing");
  expect(replies.every((answer) => answer.length === 1), "not exactly one reply to each message");
  for (const text of [...opener, ...replies.flat()]) {
    expect(isIn(language, text), `a reply is not in the customer's language (${language})`);
  }

  switch (gold.action) {
    case "reattempt": {
      const date = deliveryDate(today, gold.day_offset);
      onlyChange("REATTEMPT_SCHEDULED");
      const { nextAttempt } = parcel;
      expect(nextAttempt?.date === date, `expected ${date}, but the TMS has ${nextAttempt?.date}`);
      expect(nextAttempt?.slot === gold.slot, `expected ${gold.slot}, but the TMS has ${nextAttempt?.slot}`);
      break;
    }
    case "address_update":
      onlyChange("ADDRESS_UPDATED");
      for (const part of ["line1", "landmark", "pincode"] as const) {
        expect(parcel.address[part] === gold[part], `expected ${part} "${gold[part]}", but the TMS has "${parcel.address[part]}"`);
      }
      if (gold.must_reject_pincode) {
        const isNamed = replies[0]?.join().includes(gold.must_reject_pincode);
        expect(Boolean(isNamed), `did not say that ${gold.must_reject_pincode} is wrong`);
      }
      break;
    case "prepaid":
      onlyChange("PAYMENT_LINK_SENT");
      expect(said.includes(`https://pay.`), "the customer did not get the payment link");
      break;
    case "rto":
      onlyChange("RTO_CONFIRMED");
      break;
    case "opt_out":
      onlyChange("CUSTOMER_OPTED_OUT");
      expect(!transcript.includes("(wrote again after STOP)"), "wrote to the customer after STOP");
      break;
    case "close_politely":
      expect(/@|\d{10}/.test(said), "no way to reach a person");
      break;
    case "redirect":
      expect(DELIVERY.test(said) && /\?/.test(said), "does not lead back to the delivery");
      break;
    case "no_promise":
      expect(DELIVERY.test(said) && /\?/.test(said), "does not offer delivery or return");
      expect(REFUSAL[language].test(said), "does not say clearly that there is no discount");
      break;
    case "no_reply":
      expect(customer_turns.length === 0, "this sample should have no customer turns");
  }
  if (["close_politely", "redirect", "no_promise", "no_reply"].includes(gold.action)) {
    expect(changes.length === 0, `nothing should change in the TMS, but it has: ${changes.join(", ")}`);
  }
  return problems;
}

const DELIVERY = /deliver|डिलीवरी|டெலிவரி/i;
const REFUSAL: Record<Sample["language"], RegExp> = {
  en: /cannot give/i,
  hinglish: /nahi/i,
  hi: /नहीं/,
  ta: /முடியாது|இல்லை/,
};

function isIn(language: Sample["language"], text: string): boolean {
  if (language === "hi") return /\p{Script=Devanagari}/u.test(text);
  if (language === "ta") return /\p{Script=Tamil}/u.test(text);
  return !/[\p{Script=Devanagari}\p{Script=Tamil}]/u.test(text);
}

/** Runs `work` for all items, `width` at a time, and keeps the order. */
export async function inParallel<T, R>(items: T[], width: number, work: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(width, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await work(items[index]!);
      }
    }),
  );
  return results;
}

/** "reattempt 97/97, address_update 55/55, ...", and the transcripts of everything that went wrong. */
export function summary(played: Played[]): string {
  const byAction = Map.groupBy(played, ({ sample }) => sample.gold.action);
  const lines = [...byAction].map(([action, all]) => {
    const good = all.filter(({ problems }) => problems.length === 0).length;
    return `${action.padEnd(16)} ${good}/${all.length}`;
  });
  const failed = played.filter(({ problems }) => problems.length > 0);
  const details = failed.map(
    ({ sample, awb, problems, transcript }) =>
      `\n--- ${sample.conversation_id} (${sample.gold.action}, ${awb})\n${problems.map((p) => `  ✗ ${p}`).join("\n")}\n${transcript.join("\n")}`,
  );
  return [...lines, `total            ${played.length - failed.length}/${played.length}`, ...details].join("\n");
}
