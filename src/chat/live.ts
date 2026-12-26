import { openAi } from "@/ai/model";
import { secondReader, type SecondReader } from "@/ai/second-reader";
import { db } from "@/db/client";
import { env } from "@/lib/env";
import type { Lane } from "@/tms/rate-limiter";
import { tmsForTenant } from "@/tms/tenants";
import type { ChatDeps } from "./store";

/**
 * The chat service with the real database, the real TMS and the real AI model. Background jobs may use
 * only part of the TMS's 30 calls a minute, so that a customer never waits for them.
 */
export function liveChat(lane: Lane = "interactive"): ChatDeps {
  return { db: db(), tmsFor: (tenantId) => tmsForTenant(db(), tenantId, lane), secondReader: liveReader() };
}

let reader: SecondReader | undefined;

/** One per server, because it remembers when the model was down. */
function liveReader(): SecondReader | undefined {
  const { OPENAI_API_KEY: apiKey, AI_MODEL: model, AI_DAILY_LIMIT: dailyLimit } = env();
  if (!apiKey) return undefined;
  reader ??= secondReader({ db: db(), ask: openAi({ apiKey, model }), dailyLimit });
  return reader;
}
