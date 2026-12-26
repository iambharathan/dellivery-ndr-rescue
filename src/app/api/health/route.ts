import { db } from "@/db/client";
import { env } from "@/lib/env";
import { healthHook } from "@/ops/health";

export const dynamic = "force-dynamic";

export function GET() {
  const version = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local";
  return healthHook(db(), { hasScheduler: Boolean(env().CRON_SECRET), version });
}
