import { parseArgs } from "node:util";
import { env } from "@/lib/env";
import { istDate } from "@/lib/ist";
import { agentAt, sandbox } from "./live";
import { inParallel, play, summary, type Played } from "./play";
import { loadSamples, type Sample } from "./samples";

/**
 * Plays sample conversations against a running app and the real TMS sandbox:
 *   pnpm eval:live                                   one of each kind and language, on localhost
 *   pnpm eval:live --app https://... --per 3         three of each kind, on the live site
 *   pnpm eval:live --only opt_out --per 100          all of one kind
 *
 * One conversation needs about five TMS calls, and the sandbox allows 30 a minute.
 */
const { values } = parseArgs({
  options: {
    app: { type: "string", default: "http://localhost:3000" },
    per: { type: "string", default: "1" },
    only: { type: "string" },
  },
});
const { TMS_BASE_URL, TMS_API_KEY } = env();
if (!TMS_API_KEY) throw new Error("Set TMS_API_KEY in .env.local");

const kindOf = ({ gold, language }: Sample) => `${gold.action} ${language}`;
const samples = [...Map.groupBy(loadSamples(), kindOf).values()]
  .flatMap((same) => same.slice(0, Number(values.per)))
  .filter(({ gold }) => !values.only || gold.action === values.only);

const agent = agentAt(values.app, TMS_API_KEY);
const tms = sandbox(TMS_BASE_URL, TMS_API_KEY);
const startedAt = Date.now();
const played = await inParallel(samples, 4, async (sample): Promise<Played> => {
  const result = await play(sample, agent, tms, istDate()).catch((error: unknown) => ({
    sample,
    awb: "?",
    problems: [String(error)],
    transcript: [],
    rescued: false,
  }));
  console.log(`${result.problems.length === 0 ? "✓" : "✗"} ${sample.conversation_id} ${kindOf(sample)} ${result.awb}`);
  return result;
});
console.log(`\n${summary(played)}\n\n${values.app}, ${Math.round((Date.now() - startedAt) / 1000)} seconds`);
process.exitCode = played.every(({ problems }) => problems.length === 0) ? 0 : 1;
