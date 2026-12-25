import { startHook } from "@/chat/hooks";
import { liveChat } from "@/chat/live";
import { env } from "@/lib/env";

/** Seconds. Longer than the hook may take, so it always gets to answer. */
export const maxDuration = 300;

export function POST(request: Request) {
  return startHook({ ...liveChat(), enabled: env().EVAL_HOOKS_ENABLED }, request);
}
