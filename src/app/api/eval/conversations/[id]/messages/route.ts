import { messageHook } from "@/chat/hooks";
import { liveChat } from "@/chat/live";
import { env } from "@/lib/env";

/** Seconds. Longer than the hook may take, so it always gets to answer. */
export const maxDuration = 300;

export async function POST(request: Request, { params }: RouteContext<"/api/eval/conversations/[id]/messages">) {
  const { id } = await params;
  return messageHook({ ...liveChat(), enabled: env().EVAL_HOOKS_ENABLED }, id, request);
}
