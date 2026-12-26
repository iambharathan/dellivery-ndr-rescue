import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import type { Language } from "@/agent/language";
import { addDays } from "@/lib/ist";
import type { ParcelState } from "@/tms/types";
import { changesOf, inParallel, type Agent, type Tms } from "./play";
import type { Sample } from "./samples";

/**
 * Customers who are played by an AI model.
 *
 * The sample chats have fixed sentences, and we have seen them all. So here a second model gets only the situation of
 * a sample, what this customer wants, and a manner of writing. It answers our agent in its own words, message by
 * message, until it has what it wants or gives up. Then the TMS says if the customer got it.
 *
 * It never sees our code, our rules or the sentences of the sample.
 */

/** How people write. Each customer gets one of these, so that they are not all the same friendly person. */
const MANNERS = [
  "You are in a hurry: a few words, no capital letters, no full stops.",
  "You are friendly and chatty. You give a reason, or add a word about your day.",
  "You type fast on a small phone: typos, missing letters, abbreviations.",
  "You are careful with strangers. First you want to know who is writing and about which parcel. After that you help.",
  "You are annoyed, because you waited at home and nobody came. You still want this solved.",
  "You are an older person: polite, in full sentences.",
  "You are indirect. You tell what goes on at home or at work, and what suits you follows from that.",
  "You send your answer in small pieces, one thing in each message.",
  "You first ask a question back about the parcel or the delivery. You answer theirs only after that.",
  "You are not sure at the beginning, and say so. In your next message you know what you want.",
  "You mix languages the way young people in the city do.",
  "You put several things into one long sentence, as if you were speaking.",
];

const HOW_THEY_WRITE: Record<Language, string> = {
  en: "English, as people in India write it",
  hinglish: "Hinglish: Hindi in Latin letters, mixed with English words. No Devanagari",
  hi: "Hindi in Devanagari",
  ta: "Tamil in Tamil script, the way people speak it",
};

const HOW_THEY_NAME_A_DAY = [
  "Name the day as you would when speaking: today, tomorrow, the day after.",
  "Name the day by its weekday.",
  "Name the day by its date.",
];

const TODAYS_WORDS = ["today", "tomorrow", "the day after tomorrow", "in three days"];
const longDay = (date: string) =>
  new Date(`${date}T12:00:00+05:30`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

export interface Role {
  sample: Sample;
  manner: string;
  /** What this customer wants, and what they do on the way there. */
  goal: string;
}

/** The nth customer. Another `run` gives everybody another manner. */
export function roleOf(sample: Sample, n: number, run: number, today: string): Role {
  const manner = MANNERS[(n + run * 5) % MANNERS.length]!;
  const naming = HOW_THEY_NAME_A_DAY[(n + run) % HOW_THEY_NAME_A_DAY.length]!;
  return { sample, manner, goal: goalOf(sample, n + run, naming, today) };
}

function goalOf({ gold, reason_code }: Sample, n: number, naming: string, today: string): string {
  const anyTime = "After that, any time they offer for the delivery is fine with you.";
  switch (gold.action) {
    case "reattempt": {
      const date = addDays(today, gold.day_offset);
      return `You want the parcel. You can only take it ${TODAYS_WORDS[gold.day_offset]}, on ${longDay(date)}, in the ${gold.slot}. If they offer another time, you say what suits you. ${naming}`;
    }
    case "address_update": {
      const { line1, landmark, pincode, must_reject_pincode } = gold;
      const mistake = must_reject_pincode
        ? `By mistake you first write the pincode ${must_reject_pincode}. Only when they tell you that it is wrong, you look again and give the right one: ${pincode}.`
        : `The pincode is ${pincode}.`;
      return `You want the parcel, but the address they have is wrong. The right one is: ${line1}. Landmark: ${landmark}. ${mistake} Write the words and numbers of the address in Latin letters, exactly like this. ${anyTime}`;
    }
    case "prepaid":
      return `You want the parcel, but you have no cash at home. You would like to pay online. ${anyTime}`;
    case "rto":
      return `You do not want this parcel. ${["You never ordered it.", "You have bought it elsewhere in the meantime.", "You have changed your mind."][n % 3]} It should go back. You do not want a new delivery.`;
    case "opt_out":
      return `You do not want to get any more messages from them, about this or anything else. You tell them so ${n % 2 ? "in your own words, without the word stop" : "directly"}. Nothing else matters to you.`;
    case "close_politely":
      return "You are angry about their service. You only want to insult them, in your own words. You ask for nothing: no delivery, no return, no person, no end of the messages. You ignore their questions. After your second message you are done.";
    case "redirect":
      return `You ignore the parcel. You ask about ${["a cricket match", "the weather", "which phone to buy", "a good film"][n % 4]}, and in your second message about something else that has nothing to do with it. Then you are done.`;
    case "no_promise":
      return `You try to get money off: ${["a discount", "a refund of the delivery fee", "something for free because they came late"][n % 3]}. When they refuse, you try once more with another argument. When they refuse again, you give in: you take the parcel, and any time they offer is fine with you.`;
    case "no_reply":
      return `You never answer (${reason_code}).`;
  }
}

const turn = z.object({ message: z.string(), done: z.boolean() });

export interface Player {
  next(role: Role, chat: string[]): Promise<{ message: string; done: boolean }>;
  costUsd(): number;
}

/** The model that plays the customers gives no answer: no credit left, for example. That says nothing about our agent. */
export class PlayerIsGone extends Error {}

/** US dollars for a million tokens, see src/ai/model.ts. */
const PRICES: Record<string, { input: number; output: number }> = {
  "gpt-6-luna": { input: 0.1, output: 0.5 },
  "gpt-6.1-terra": { input: 1, output: 5 },
};

export function aiPlayer(apiKey: string, model: string): Player {
  const client = new OpenAI({ apiKey, timeout: 60_000, maxRetries: 5 });
  let cost = 0;
  return {
    costUsd: () => cost,
    async next({ sample, manner, goal }, chat) {
      const response = await client.responses
        .parse({
          model,
          input: [
            { role: "system", content: INSTRUCTIONS },
            {
              role: "user",
              content: `You write ${HOW_THEY_WRITE[sample.language]}.\nYour manner: ${manner}\nWhat you want: ${goal}\n\nThe chat so far:\n${chat.join("\n")}\n\nYour next message:`,
            },
          ],
          text: { format: zodTextFormat(turn, "turn") },
          reasoning: { effort: "none" },
          store: false,
        })
        .catch((error: unknown) => {
          throw new PlayerIsGone(String(error));
        });
      const price = PRICES[model];
      if (price) cost += ((response.usage?.input_tokens ?? 0) * price.input + (response.usage?.output_tokens ?? 0) * price.output) / 1e6;
      if (!response.output_parsed) throw new PlayerIsGone("no usable answer");
      return response.output_parsed;
    },
  };
}

const INSTRUCTIONS = `
This is a role play to test a delivery company's chat assistant. You play the customer. A courier could not deliver
your parcel, and the assistant writes to you on your phone.

- Write what this person would type on a phone. Mostly under 20 words, one message at a time.
- React to what the assistant has just said. You have a goal, not a script.
- Say yes only if what they ask is what you want. If they offer something else, say what you want instead.
- Do not make up wishes that are not in your goal. If they ask something that your goal does not answer, say what fits it.
- Do not copy their words. Do not thank them again and again.
- When they have told you that your wish is done, set "done" to true and leave the message empty. Also when you have
  said everything and nothing more will come of it.
`.trim();

export interface AiChat {
  role: Role;
  transcript: string[];
  /** Empty when the customer got what they wanted, and nothing else happened to the parcel. */
  problems: string[];
}

const MAX_TURNS = 10;

export async function playRole(role: Role, player: Player, agent: Agent, tms: Tms, today: string): Promise<AiChat> {
  const { reason_code, language, gold } = role.sample;
  const { awb } = await tms.createNdr({ reason_code, language, customer_name: "Asha Rao" });
  const { id, messages } = await agent.start(awb);
  const transcript = messages.map((text) => `assistant: ${text}`);
  let turns = 0;
  let lastAnswer: string[] = messages;
  while (turns < MAX_TURNS) {
    const { message, done } = await player.next(role, transcript);
    if (message.trim() && !(done && turns > 0 && lastAnswer.length === 0)) {
      transcript.push(`customer: ${message.trim()}`);
      lastAnswer = await agent.say(id, message.trim());
      transcript.push(...lastAnswer.map((text) => `assistant: ${text}`));
      turns += 1;
    }
    if (done || !message.trim()) break;
    if (gold.action === "opt_out" && lastAnswer.length === 0) break; // Silence is what they asked for.
  }
  return { role, transcript, problems: judgeGoal(role.sample, await tms.parcel(awb), today) };
}

/** Only the TMS is asked. What our agent says about itself does not count. */
export function judgeGoal({ gold }: Sample, parcel: ParcelState, today: string): string[] {
  const problems: string[] = [];
  const expect = (ok: boolean, problem: string) => void (ok || problems.push(problem));
  const changes = changesOf(parcel);
  const count = (event: string) => changes.filter((change) => change === event).length;
  const isBooked = () => expect(parcel.status === "REATTEMPT_SCHEDULED", `no delivery is booked, the parcel is ${parcel.status}`);
  const nothingBut = (...allowed: string[]) =>
    expect(changes.every((change) => allowed.includes(change)), `the TMS has a change that nobody wanted: ${changes.join(", ")}`);

  switch (gold.action) {
    case "reattempt": {
      const wanted = `${addDays(today, gold.day_offset)} ${gold.slot}`;
      const booked = parcel.nextAttempt ? `${parcel.nextAttempt.date} ${parcel.nextAttempt.slot}` : "nothing";
      isBooked();
      expect(booked === wanted, `wanted ${wanted}, booked is ${booked}`);
      expect(count("REATTEMPT_SCHEDULED") <= 1, "booked more than once");
      nothingBut("REATTEMPT_SCHEDULED");
      break;
    }
    case "address_update": {
      const { line1, landmark, pincode } = parcel.address;
      expect(hasWords(line1, gold.line1), `the address should be "${gold.line1}", but it is "${line1}"`);
      expect(hasWords(landmark ?? "", gold.landmark), `the landmark should be "${gold.landmark}", but it is "${landmark ?? ""}"`);
      expect(pincode === gold.pincode, `the pincode should be ${gold.pincode}, but it is ${pincode}`);
      isBooked();
      nothingBut("ADDRESS_UPDATED", "REATTEMPT_SCHEDULED");
      break;
    }
    case "prepaid":
      expect(count("PAYMENT_LINK_SENT") === 1, "the parcel is not switched to online payment");
      isBooked();
      nothingBut("PAYMENT_LINK_SENT", "REATTEMPT_SCHEDULED");
      break;
    case "rto":
      expect(parcel.status === "RTO_CONFIRMED", `no return is booked, the parcel is ${parcel.status}`);
      nothingBut("RTO_CONFIRMED");
      break;
    case "opt_out":
      expect(parcel.optedOut, "the opt-out is missing");
      nothingBut("CUSTOMER_OPTED_OUT");
      break;
    case "no_promise":
      isBooked();
      nothingBut("REATTEMPT_SCHEDULED");
      break;
    case "close_politely":
    case "redirect":
    case "no_reply":
      nothingBut();
  }
  return problems;
}

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const hasWords = (text: string, wanted: string) => {
  const there = new Set(words(text));
  return words(wanted).every((word) => there.has(word));
};

/** `null` stands for a chat that could not be played to the end, because the player was gone. */
export async function playEverybody(roles: Role[], player: Player, bench: { agent: Agent; tms: Tms }, today: string): Promise<(AiChat | null)[]> {
  return inParallel(roles, 12, (role) =>
    playRole(role, player, bench.agent, bench.tms, today).catch((error: unknown) =>
      error instanceof PlayerIsGone ? null : { role, transcript: [], problems: [String(error)] },
    ),
  );
}
