import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { log } from "@/lib/log";

export const dynamic = "force-dynamic";

/** Is the app up, and can it reach its database? It does not call the TMS: that would use up the allowance. */
export async function GET() {
  const startedAt = Date.now();
  try {
    await db().execute(sql`select 1`);
  } catch (error) {
    log.error("health.database_unreachable", { error });
    return Response.json({ ok: false, database: "unreachable" }, { status: 503 });
  }
  return Response.json({
    ok: true,
    database: "ok",
    database_ms: Date.now() - startedAt,
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
  });
}
