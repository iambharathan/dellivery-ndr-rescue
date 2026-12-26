import { env } from "@/lib/env";

/**
 * What a rescue costs, in rupees. The head of operations wants to know it: above ten rupees she needs a story for finance.
 *
 * With every chat, two things cost money: the messages that we send, and the messages that the AI model reads for us.
 * The web chat of the pilot is free, so each message counts with the price of a WhatsApp message in India. And we count
 * everybody we have written to: those who never answer are paid for by those who are rescued.
 *
 * Not in it: the hosting, which costs the same every month, and the time of the desk.
 */

/** "If it's more than ten rupees I need a story for finance." */
export const COST_LIMIT_INR = 10;

export interface Usage {
  /** Messages that we have sent, from the agent or from a person. What the customer sends is free. */
  sent: number;
  /** What the AI model has cost, in US dollars. */
  ai_usd: number;
}

export interface Cost {
  messages: number;
  ai: number;
  total: number;
}

export function costOf({ sent, ai_usd }: Usage): Cost {
  const { MESSAGE_PRICE_INR, USD_INR } = env();
  const messages = sent * MESSAGE_PRICE_INR;
  const ai = ai_usd * USD_INR;
  return { messages, ai, total: messages + ai };
}

/** Null while nobody is rescued: then there is nothing to divide by. */
export const costPerRescue = (usage: Usage & { rescued: number }): number | null =>
  usage.rescued === 0 ? null : costOf(usage).total / usage.rescued;

/** "₹0.41", "₹1,250", and "under ₹0.01" for what is too small to print. */
export function rupees(amount: number): string {
  if (amount > 0 && amount < 0.01) return "under ₹0.01";
  const digits = amount < 100 ? 2 : 0;
  return `₹${amount.toLocaleString("en-IN", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}
