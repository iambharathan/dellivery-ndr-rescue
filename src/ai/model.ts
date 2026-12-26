import OpenAI, { APIError, AuthenticationError, PermissionDeniedError } from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { Question } from "@/agent/state";
import { PAUSED } from "@/db/schema";
import type { Masked } from "./mask";
import { answerForm, describeTurn, INSTRUCTIONS, type Answer } from "./prompt";

/**
 * One call to the AI model. This is the only file that talks to OpenAI.
 *
 * It never throws. Whatever goes wrong, the answer is null, and our own rules go on alone.
 */
export interface ModelCall {
  model: string;
  /** The part of the prompt that belongs to this message, exactly as it was sent. */
  prompt: string;
  answer: Answer | null;
  /** "answered", or why there is no answer. */
  outcome: string;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  /** Null when we do not know what the model costs. */
  costUsd: number | null;
  latencyMs: number;
}
export type AskModel = (masked: Masked, question: Question | null) => Promise<ModelCall>;

/** US dollars for a million tokens, from the price list on 25 December 2026. */
const PRICES: Record<string, { input: number; cached: number; cacheWrite: number; output: number }> = {
  "gpt-6-luna": { input: 0.1, cached: 0.01, cacheWrite: 0.125, output: 0.5 },
  "gpt-6.1-terra": { input: 1, cached: 0.1, cacheWrite: 1.25, output: 5 },
};

/** An answer takes about one second. A customer should not wait much longer for one that does not come. */
const TIMEOUT_MS = 6_000;
const TRIES_AFTER_THE_FIRST = 1;
/** After a failure we leave the model alone for a while. Without a valid key or credit, for longer. */
const PAUSE_MS = 30_000;
const LONG_PAUSE_MS = 5 * 60_000;
/** The first is what an empty account really answers (26 December 2026), the second what the documentation says. */
const NO_CREDIT = ["credit_balance_exhausted", "insufficient_quota"];

export function openAi({
  apiKey,
  model,
  baseURL,
  timeoutMs = TIMEOUT_MS,
}: {
  apiKey: string;
  model: string;
  /** For tests: a server that only looks like OpenAI. */
  baseURL?: string;
  timeoutMs?: number;
}): AskModel {
  const client = new OpenAI({ apiKey, baseURL, timeout: timeoutMs, maxRetries: TRIES_AFTER_THE_FIRST });
  const price = PRICES[model];
  let pausedUntil = 0;

  return async (masked, question) => {
    const prompt = describeTurn(masked, question);
    const started = Date.now();
    const none = { model, prompt, answer: null, inputTokens: 0, cachedTokens: 0, outputTokens: 0, costUsd: 0 };
    if (started < pausedUntil) return { ...none, outcome: PAUSED, latencyMs: 0 };
    try {
      const response = await client.responses.parse({
        model,
        input: [
          { role: "system", content: INSTRUCTIONS },
          { role: "user", content: prompt },
        ],
        text: { format: zodTextFormat(answerForm, "reading") },
        // Filling in a form needs no long thinking: "low" was not better, but twice as expensive.
        reasoning: { effort: "none" },
        max_output_tokens: 1_000,
        // Do not keep it for later. OpenAI may still log it for 30 days against abuse: hence the masking.
        store: false,
      });
      const used = response.usage;
      const cached = used?.input_tokens_details.cached_tokens ?? 0;
      const written = used?.input_tokens_details.cache_write_tokens ?? 0;
      const [input, output] = [used?.input_tokens ?? 0, used?.output_tokens ?? 0];
      const answer = response.output_parsed;
      return {
        ...none,
        answer,
        outcome: answer ? "answered" : (response.incomplete_details?.reason ?? "refused"),
        inputTokens: input,
        cachedTokens: cached,
        outputTokens: output,
        costUsd: price
          ? ((input - cached - written) * price.input + cached * price.cached + written * price.cacheWrite + output * price.output) / 1e6
          : null,
        latencyMs: Date.now() - started,
      };
    } catch (error) {
      const needsSomebody =
        error instanceof AuthenticationError ||
        error instanceof PermissionDeniedError ||
        (error instanceof APIError && NO_CREDIT.includes(error.code ?? ""));
      pausedUntil = Date.now() + (needsSomebody ? LONG_PAUSE_MS : PAUSE_MS);
      return { ...none, outcome: nameOf(error), latencyMs: Date.now() - started };
    }
  };
}

/** The kind of failure, without its message: that could repeat the customer's text. */
function nameOf(error: unknown): string {
  if (error instanceof APIError && (error.code || error.status)) return `${error.status ?? ""} ${error.code ?? ""}`.trim();
  return error instanceof Error ? error.constructor.name : "unknown";
}
