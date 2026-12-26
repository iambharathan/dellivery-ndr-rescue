import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { env } from "@/lib/env";
import { istDate } from "@/lib/ist";
import { aiPlayer, playEverybody, roleOf } from "./ai-customer";
import { withBench } from "./bench";
import { asText, type CustomerRun } from "./report";
import { loadSamples } from "./samples";

/**
 * Lets an AI model play the customers, see ai-customer.ts:
 *   pnpm eval:customers --run 2                   279 customers. Costs about a dollar
 *   pnpm eval:customers --run 2 --per 1           one of each kind and language, for a first look
 *
 * Another number for the run gives everybody another manner. The result is saved in evals/results, and a run that is
 * already there is not overwritten: only the first run of a number is an exam.
 */
const { values } = parseArgs({
  options: { run: { type: "string" }, per: { type: "string", default: "300" }, model: { type: "string", default: "gpt-6.1-terra" } },
});
const run = Number(values.run);
if (!Number.isInteger(run) || run < 2) throw new Error("Give the run a number that is not used yet: --run 2");
const { OPENAI_API_KEY: apiKey, AI_MODEL: readBy } = env();
if (!apiKey) throw new Error("Set OPENAI_API_KEY in .env.local");

/** A Monday morning, so that no wished day is a Sunday. */
const NOW = new Date("2026-12-28T11:00:00+05:30");
const today = istDate(NOW);
const isLook = values.per !== "300";
const file = fileURLToPath(new URL(`./results/${isLook ? "look" : "ai-customers"}-${run}.json`, import.meta.url));

const samples = loadSamples().filter(({ gold }) => gold.action !== "no_reply");
const roles = [...Map.groupBy(samples.map((sample, n) => roleOf(sample, n, run - 1, today)), ({ sample }) => `${sample.gold.action} ${sample.language}`).values()].flatMap(
  (same) => same.slice(0, Number(values.per)),
);
const player = aiPlayer(apiKey, values.model);
const { played, usage } = await withBench({ now: NOW }, async (bench) => ({
  played: await playEverybody(roles, player, bench, today),
  usage: await bench.aiUsage(),
}));

const chats = played.flatMap((chat) => {
  if (!chat) return [];
  const { sample, manner, goal } = chat.role;
  return [{ sample: sample.conversation_id, action: sample.gold.action, language: sample.language, manner, goal, chat: chat.transcript, problems: chat.problems }];
});
const head: Omit<CustomerRun, "chats"> = { run, madeOn: istDate(), today, playedBy: values.model, readBy, asked: roles.length, cutOff: roles.length - chats.length };
const lines = chats.map((chat) => `    ${JSON.stringify(chat)}`).join(",\n");
const fields = Object.entries(head).map(([name, value]) => `  ${JSON.stringify(name)}: ${JSON.stringify(value)},\n`);
writeFileSync(file, `{\n${fields.join("")}  "chats": [\n${lines}\n  ]\n}\n`, { flag: isLook ? "w" : "wx" });

for (const { sample, action, language, chat, problems } of chats.filter(({ problems }) => problems.length > 0)) {
  console.log(`--- ${sample} (${action}, ${language})\n${problems.map((problem) => `  ✗ ${problem}`).join("\n")}\n${chat.join("\n")}\n`);
}
console.log(asText(chats));
if (head.cutOff > 0) console.log(`${head.cutOff} chats were cut off, because the model that plays the customers gave no answer. They do not count.`);
console.log(`\nThe customers cost $${player.costUsd().toFixed(2)}, and our agent's reader $${usage.costUsd.toFixed(4)} (${usage.answered} of ${usage.calls} answered). Saved in ${file}`);
