import { env } from "@/lib/env";
import type { Parts } from "@/ops/health";

/** What is switched on here. Never the values, only whether there is one. */
export function parts(): Parts {
  const { CRON_SECRET, TMS_API_KEY, OPENAI_API_KEY } = env();
  return { hasScheduler: Boolean(CRON_SECRET), hasTmsKey: Boolean(TMS_API_KEY), hasAiKey: Boolean(OPENAI_API_KEY) };
}
