import { lt, max, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { jobRuns } from "@/db/schema";

/**
 * The heartbeat of the background job. Every run leaves a row when it has finished. If the scheduler stops, or
 * the job fails again and again, no new row comes, and the console says so.
 */

/** It should run every minute. One or two missing runs are no reason to wake somebody. */
const LATE_MS = 5 * 60_000;

export async function saveRun(db: Db, run: { tookMs: number; done: Record<string, number> }): Promise<void> {
  await db.insert(jobRuns).values(run);
  await db.delete(jobRuns).where(lt(jobRuns.at, sql`now() - interval '2 days'`));
}

/** Null if it has never run. */
export async function lastRunAt(db: Db): Promise<Date | null> {
  const [row] = await db.select({ at: max(jobRuns.at) }).from(jobRuns);
  return row?.at ?? null;
}

export const isLate = (lastRun: Date | null): boolean => lastRun === null || Date.now() - lastRun.getTime() > LATE_MS;
