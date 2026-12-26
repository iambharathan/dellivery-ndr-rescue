import { sameSecret } from "@/lib/crypto";
import { log } from "@/lib/log";
import { settleDue } from "@/writes/settle";
import { reportSettled } from "./converse";
import { followUp } from "./follow-up";
import { endOptedOutChats } from "./opt-out";
import type { ChatDeps } from "./store";

/**
 * The background job. The database's scheduler calls it every minute.
 *
 * It finishes TMS writes whose server died or ran out of time, tells the customers how it went, and looks
 * after customers who do not answer. Two calls at once do no harm: every write and every chat belongs to
 * one worker at a time.
 */
export async function sweepHook(
  deps: ChatDeps & { secret?: string; waitMinutes: number },
  request: Request,
): Promise<Response> {
  const given = request.headers.get("authorization") ?? "";
  if (!deps.secret || !sameSecret(given, `Bearer ${deps.secret}`)) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }
  const startedAt = Date.now();
  // Counted from the start, so the time that one step does not need is there for the next.
  const withinSeconds = (seconds: number) => ({ deadline: startedAt + seconds * 1000 });
  const settled = (await settleDue(deps, withinSeconds(30))).length;
  const reported = await reportSettled(deps, withinSeconds(38));
  const silenced = await endOptedOutChats(deps.db);
  const { reminded, handedOver } = await followUp(deps, { waitMinutes: deps.waitMinutes, ...withinSeconds(50) });

  const done = { settled, reported, silenced, reminded, handed_over: handedOver };
  if (Object.values(done).some((count) => count > 0)) log.info("sweep.done", done);
  return Response.json(done);
}
