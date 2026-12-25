import { liveChat } from "@/chat/live";
import { sweepHook } from "@/chat/sweep";
import { env } from "@/lib/env";

export const maxDuration = 60;

export function POST(request: Request) {
  return sweepHook({ ...liveChat("background"), secret: env().CRON_SECRET }, request);
}
