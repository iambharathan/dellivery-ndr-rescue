import { liveChat } from "@/chat/live";
import { sweepHook } from "@/chat/sweep";
import { env } from "@/lib/env";

export const maxDuration = 60;

export function POST(request: Request) {
  const { CRON_SECRET: secret, REMIND_AFTER_MINUTES: waitMinutes } = env();
  return sweepHook({ ...liveChat("background"), secret, waitMinutes }, request);
}
