import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { istDate } from "@/lib/ist";
import { costPerRescue, rupees } from "@/ops/cost";
import { withBench } from "./bench";
import { inParallel, play, summary } from "./play";
import { asText, type SampleRun } from "./report";
import { loadSamples } from "./samples";

/**
 * Plays the client's 300 sample chats through the whole agent, and saves the result for the page "Accuracy":
 *   pnpm eval:samples             with the AI model, if there is a key. Costs about half a cent
 *   pnpm eval:samples --rules     the rules alone
 *
 * It needs the database (`pnpm db:up`) and takes about ten seconds. The TMS is our fake one, because the real sandbox
 * would need an hour for so many calls. `pnpm eval:live` plays 36 of the chats against the real one.
 */
const { values } = parseArgs({ options: { rules: { type: "boolean", default: false } } });

/** A Monday morning, so that no wished day is a Sunday. */
const NOW = new Date("2026-12-28T11:00:00+05:30");
const FILE = fileURLToPath(new URL("./results/samples.json", import.meta.url));

const { played, ai } = await withBench({ now: NOW, ai: !values.rules }, async ({ agent, tms, aiUsage }) => ({
  played: await inParallel(loadSamples(), 10, (sample) => play(sample, agent, tms, istDate(NOW))),
  ai: await aiUsage(),
}));

const chats = played.map(({ sample, problems, transcript, rescued }) => ({
  sample: sample.conversation_id,
  action: sample.gold.action,
  language: sample.language,
  sent: transcript.filter((line) => line.startsWith("agent:")).length,
  rescued,
  problems,
  chat: problems.length > 0 ? transcript.map((line) => line.replace(/^agent:\s*/, "assistant: ")) : [],
}));
const result: SampleRun = { madeOn: istDate(), ai, chats };
// One line for each chat, so that a change can be read in Git.
const lines = chats.map((chat) => `    ${JSON.stringify(chat)}`).join(",\n");
writeFileSync(FILE, `{\n  "madeOn": ${JSON.stringify(result.madeOn)},\n  "ai": ${JSON.stringify(ai)},\n  "chats": [\n${lines}\n  ]\n}\n`);

const failed = played.filter(({ problems }) => problems.length > 0);
if (failed.length > 0) console.log(`${summary(failed)}\n`);

const sent = chats.reduce((sum, chat) => sum + chat.sent, 0);
const rescued = chats.filter((chat) => chat.rescued).length;
const cost = costPerRescue({ sent, ai_usd: ai.costUsd, rescued });
console.log(`
${asText(chats)}

${ai.calls === 0 ? "The rules alone" : `The AI has read ${ai.calls} messages, answered ${ai.answered}, for $${ai.costUsd.toFixed(4)}`}
${sent} messages sent, ${rescued} deliveries booked: ${cost === null ? "no price without a rescue" : `${rupees(cost)} for each`}
Saved in evals/results/samples.json`);
process.exitCode = failed.length === 0 ? 0 : 1;
