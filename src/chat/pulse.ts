import { eq, max } from "drizzle-orm";
import type { Db } from "@/db/client";
import { conversations, timelineEvents } from "@/db/schema";
import { isLate, lastRunAt } from "./job-runs";

/**
 * Changes whenever something on the page may have changed. Browsers ask for this every few seconds and load the
 * page again only when it is different, so an open console costs almost nothing.
 *
 * It also changes when the background job stops. On a quiet day nothing else would, and nobody would see the alarm.
 */
export async function pulse(db: Db, shipmentId?: string): Promise<string> {
  const [[event], [chat], lastRun] = await Promise.all([
    db
      .select({ id: max(timelineEvents.id) })
      .from(timelineEvents)
      .where(shipmentId ? eq(timelineEvents.shipmentId, shipmentId) : undefined),
    db
      .select({ at: max(conversations.updatedAt) })
      .from(conversations)
      .where(shipmentId ? eq(conversations.shipmentId, shipmentId) : undefined),
    lastRunAt(db),
  ]);
  return `${event?.id ?? 0}-${chat?.at?.getTime() ?? 0}${isLate(lastRun) ? "-late" : ""}`;
}
