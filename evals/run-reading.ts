import { parseArgs } from "node:util";
import { combine, needsSecondReader } from "@/agent/combine";
import { LANGUAGES } from "@/agent/language";
import { read } from "@/agent/read";
import { mask, type Masked } from "@/ai/mask";
import { openAi } from "@/ai/model";
import { toReading } from "@/ai/prompt";
import { env } from "@/lib/env";
import { FIRST_EXAM, SECOND_EXAM, TRICKY_EXAM } from "./exam-messages";
import { judge, lastQuestion, partAsked, type Verdict } from "./next-step";
import { FIRST_SET, SECOND_SET, type ByLanguage } from "./our-messages";
import { inParallel } from "./play";
import { PRACTICE, type LabelledMessage } from "./practice-messages";
import { gist } from "./reading";

/**
 * How well does the agent understand single messages: with the rules alone, and with the AI?
 *   pnpm eval:reading                    all three exams. Only their first run was a fair one, see exam-messages.ts
 *   pnpm eval:reading --set tricky       one of them: first, second or tricky
 *   pnpm eval:reading --set practice     the messages that the prompt was improved with
 *   pnpm eval:reading --set ours         the messages that the rules were written with
 *   pnpm eval:reading --unmasked         what the masking costs. All of these messages are made up
 *   pnpm eval:reading --show             print every message that went wrong
 *
 * It uses the same rules, masking, prompt and time limits as the live agent. A run costs about two cents.
 */
const SETS: Record<string, ByLanguage<LabelledMessage>[]> = {
  exam: [FIRST_EXAM, SECOND_EXAM, TRICKY_EXAM],
  first: [FIRST_EXAM],
  second: [SECOND_EXAM],
  tricky: [TRICKY_EXAM],
  practice: [PRACTICE],
  ours: [FIRST_SET, SECOND_SET],
};
const { values } = parseArgs({
  options: {
    set: { type: "string", default: "exam" },
    unmasked: { type: "boolean", default: false },
    show: { type: "boolean", default: false },
  },
});
const { OPENAI_API_KEY: apiKey, AI_MODEL: model } = env();
if (!apiKey) throw new Error("Set OPENAI_API_KEY in .env.local");
const sets = SETS[values.set];
if (!sets) throw new Error(`--set must be one of: ${Object.keys(SETS).join(", ")}`);

const ask = openAi({ apiKey, model });
const open = (text: string): Masked => ({ text, hidden: new Map(), asked: null });

const messages = sets.flatMap((set) => LANGUAGES.flatMap((language) => set[language].map((message) => ({ language, ...message }))));
const results = await inParallel(messages, 8, async ({ language, text, asked = null, expect }) => {
  const rules = read(text, { asked: partAsked(asked), names: [] });
  const masked = values.unmasked ? open(text) : mask(text, { asked: partAsked(asked) });
  const question = lastQuestion(asked);
  const call = needsSecondReader(rules, text) ? await ask(masked, question) : null;
  const second = call?.answer ? toReading(call.answer, masked, text) : null;
  const both = combine(rules, second, question);
  return { language, text, expect, seen: masked.text, call, both, alone: judge(rules, expect, asked), together: judge(both, expect, asked) };
});
type Result = (typeof results)[number];

const count = (list: Result[], reader: "alone" | "together", verdict: Verdict) => list.filter((result) => result[reader] === verdict).length;
const line = (name: string, list: Result[]) => {
  const score = (reader: "alone" | "together") => {
    const right = count(list, reader, "right");
    return `${right}/${list.length} = ${Math.round((100 * right) / list.length)}%, harmful ${count(list, reader, "harmful")}`.padEnd(32);
  };
  return `${name.padEnd(10)} rules ${score("alone")} rules + AI ${score("together")}`;
};

if (values.show) {
  for (const { text, seen, expect, both, together } of results.filter((result) => result.together !== "right")) {
    console.log(`${together}: ${text}\n   the AI saw:  ${seen}\n   expected:    ${[expect].flat().join("  or  ")}\n   understood:  ${gist(both)}\n`);
  }
}
for (const language of LANGUAGES) console.log(line(language, results.filter((result) => result.language === language)));
console.log(line("all", results));

const calls = results.flatMap(({ call }) => call ?? []);
const answered = calls.filter(({ outcome }) => outcome === "answered");
const latency = answered.map(({ latencyMs }) => latencyMs).sort((a, b) => a - b);
const at = (share: number) => latency[Math.min(latency.length - 1, Math.floor(latency.length * share))];
const cost = calls.reduce((sum, { costUsd }) => sum + (costUsd ?? 0), 0);
console.log(
  `\n${model}, ${values.unmasked ? "NOT masked" : "masked"}: asked for ${calls.length} of ${results.length} messages, answered ${answered.length}.` +
    `\nHalf of the answers took less than ${at(0.5)} ms, 95% less than ${at(0.95)} ms. $${(cost / Math.max(1, calls.length)).toFixed(6)} for a message, $${cost.toFixed(4)} for this run.`,
);
