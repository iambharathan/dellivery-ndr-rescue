import { db } from "@/db/client";
import type { Lane } from "@/tms/rate-limiter";
import { tmsForTenant } from "@/tms/tenants";
import type { ChatDeps } from "./converse";

/**
 * The chat service with the real database and the real TMS. Background jobs may use only part of the
 * TMS's 30 calls a minute, so that a customer never waits for them.
 */
export function liveChat(lane: Lane = "interactive"): ChatDeps {
  return { db: db(), tmsFor: (tenantId) => tmsForTenant(db(), tenantId, lane) };
}
