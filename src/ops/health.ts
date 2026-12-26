import { and, count, desc, eq, gte, inArray, lt, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { isLate, lastRunAt } from "@/chat/job-runs";
import type { Db } from "@/db/client";
import { aiCalls, PAUSED, tenants, tmsCalls, tmsWrites } from "@/db/schema";
import { log } from "@/lib/log";
import { aiFailure, duration } from "./labels";

/** Is everything running? The site has to work alone for weeks, so it must say when a part of it has stopped. */
export interface Health {
  /** Work is left undone, and somebody has to act. The console shows these on every page. */
  alarms: string[];
  /** Worth knowing, but the agent can do its work. */
  notes: string[];
}

/** What is switched on. What is not there cannot break. */
export interface Parts {
  hasScheduler: boolean;
  hasTmsKey: boolean;
  hasAiKey: boolean;
}

/** One call without an answer is an accident. So many in a row are not. */
const SILENT = { tms: 10, ai: 3 };

const minutesAgo = (minutes: number) => sql`now() - ${minutes} * interval '1 minute'`;

export async function checkHealth(db: Db, { hasScheduler, hasTmsKey, hasAiKey }: Parts): Promise<Health> {
  const [lastRun, isSilent, savesNothing, [ownCall], [waiting], readings] = await Promise.all([
    lastRunAt(db),
    hasOnlyFailed(db, "calls"),
    hasOnlyFailed(db, "changes"),
    db
      .select({ httpStatus: tmsCalls.httpStatus })
      .from(tmsCalls)
      .innerJoin(tenants, and(eq(tenants.id, tmsCalls.tenantId), eq(tenants.kind, "own")))
      .orderBy(desc(tmsCalls.id))
      .limit(1),
    db
      .select({ changes: count() })
      .from(tmsWrites)
      .where(and(inArray(tmsWrites.status, ["pending", "unknown"]), lt(tmsWrites.createdAt, minutesAgo(30)))),
    db
      .select({ outcome: aiCalls.outcome })
      .from(aiCalls)
      .where(and(gte(aiCalls.at, minutesAgo(24 * 60)), ne(aiCalls.outcome, PAUSED)))
      .orderBy(desc(aiCalls.id))
      .limit(SILENT.ai),
  ]);

  const alarms: string[] = [];
  if (hasScheduler && isLate(lastRun)) {
    alarms.push(
      `The background job has not run ${lastRun ? `for ${duration(Date.now() - lastRun.getTime())}` : "yet"}. Nobody new is contacted, and nobody is reminded.`,
    );
  }
  if (hasTmsKey && ownCall?.httpStatus === 401) {
    alarms.push("The TMS does not accept our key. We cannot see new failed deliveries, and we cannot change anything.");
  }
  const weGoOn = `We go on trying, and customers read "not confirmed yet".`;
  if (isSilent) alarms.push(`The TMS has not answered our last ${SILENT.tms} calls. ${weGoOn}`);
  else if (savesNothing) alarms.push(`We can read in the TMS, but our last ${SILENT.tms} attempts to change something have failed. ${weGoOn}`);
  if (waiting!.changes > 0) {
    alarms.push(`${waiting!.changes === 1 ? "One change has" : `${waiting!.changes} changes have`} been waiting for the TMS for more than 30 minutes.`);
  }

  const notes: string[] = [];
  const alone = "The agent reads with its rules alone, and asks again more often.";
  if (!hasScheduler) notes.push("The background job is switched off here. Nobody new is contacted, and nobody is reminded.");
  if (!hasTmsKey) notes.push("There is no TMS key of our own, so the agent writes to nobody by itself. Test deliveries and test runs work.");
  if (!hasAiKey) notes.push(`There is no key for the AI. ${alone}`);
  else if (readings.length === SILENT.ai && readings.every(({ outcome }) => outcome !== "answered")) {
    notes.push(`The AI has not answered our last ${SILENT.ai} questions: ${aiFailure(readings[0]!.outcome)}. ${alone}`);
  }
  return { alarms, notes };
}

/**
 * Did the TMS leave all our last calls unanswered? The changes are looked at on their own: on 26 December 2026 the
 * sandbox answered every question, but saved nothing any more.
 *
 * Only the newest call has to be fresh. The job tries an old change once in ten minutes, so ten failures take a while.
 */
async function hasOnlyFailed(db: Db, which: "calls" | "changes"): Promise<boolean> {
  const last = await db
    .select({ outcome: tmsCalls.outcome, isFresh: sql<boolean>`${tmsCalls.at} > ${minutesAgo(15)}` })
    .from(tmsCalls)
    .where(which === "changes" ? eq(tmsCalls.method, "POST") : undefined)
    .orderBy(desc(tmsCalls.id))
    .limit(SILENT.tms);
  return last.length === SILENT.tms && last[0]!.isFresh && last.every(({ outcome }) => outcome === "no_answer");
}

const n = z.coerce.number();
const day = z.object({
  /** The background job: when it last ran, how often, how long it took (median), and what it did. */
  last_run_ms_ago: n.nullable(),
  runs: n,
  run_ms: n.nullable(),
  started: n,
  reminded: n,
  handed_over: n,
  settled: n,
  reported: n,
  silenced: n,
  released: n,
  hung_up: n,
  /** Calls to the TMS. */
  calls: n,
  unanswered: n,
  over_limit: n,
  /** Changes in the TMS, and those that we found there although the reply was lost. */
  changes: n,
  found: n,
  waiting: n,
  /** Messages that the AI should read. */
  asked: n,
  read: n,
  read_ms: n.nullable(),
});
export type LastDay = z.infer<typeof day>;

/** What the parts have done in the last 24 hours. */
export async function countLastDay(db: Db): Promise<LastDay> {
  const did = (what: string) => sql`coalesce(sum((done ->> ${what})::int), 0)`;
  const { rows } = await db.execute(sql`
    select * from
      (
        select extract(epoch from now() - max(at)) * 1000 as last_run_ms_ago, count(*) as runs, percentile_cont(0.5) within group (order by took_ms) as run_ms,
          ${did("started")} as started, ${did("reminded")} as reminded, ${did("handed_over")} as handed_over,
          ${did("settled")} as settled, ${did("reported")} as reported, ${did("silenced")} as silenced, ${did("released")} as released,
          ${did("hung_up")} as hung_up
        from job_runs where at > now() - interval '24 hours'
      ) job,
      (
        select count(*) as calls, count(*) filter (where outcome = 'no_answer') as unanswered,
          count(*) filter (where outcome = 'rate_limited') as over_limit
        from tms_calls where at > now() - interval '24 hours'
      ) tms,
      (
        select count(*) filter (where status = 'confirmed' and settled_at > now() - interval '24 hours') as changes,
          count(*) filter (where confirmed_via in ('replay', 'read_back') and settled_at > now() - interval '24 hours') as found,
          count(*) filter (where status in ('pending', 'unknown')) as waiting
        from tms_writes
      ) changes,
      (
        select count(*) as asked, count(*) filter (where outcome = 'answered') as read,
          percentile_cont(0.5) within group (order by latency_ms) filter (where outcome = 'answered') as read_ms
        from ai_calls where at > now() - interval '24 hours' and outcome <> ${PAUSED}
      ) ai`);
  return day.parse(rows[0]);
}

/**
 * For machines, at /api/health. An uptime service only has to look at the status code: 503 means that the database
 * is gone or that the background job has stopped. It does not call the TMS, because that would use up the allowance.
 */
export async function healthHook(db: Db, { hasScheduler, version }: { hasScheduler: boolean; version: string }): Promise<Response> {
  const startedAt = Date.now();
  let lastRun: Date | null;
  try {
    lastRun = await lastRunAt(db);
  } catch (error) {
    log.error("health.database_unreachable", { error });
    return Response.json({ ok: false, database: "unreachable" }, { status: 503 });
  }
  const ok = !hasScheduler || !isLate(lastRun);
  const report = {
    ok,
    database: "ok",
    database_ms: Date.now() - startedAt,
    job: hasScheduler ? (ok ? "ok" : "stopped") : "switched off",
    job_seconds_ago: lastRun && Math.round((Date.now() - lastRun.getTime()) / 1000),
    version,
  };
  return Response.json(report, { status: ok ? 200 : 503 });
}
