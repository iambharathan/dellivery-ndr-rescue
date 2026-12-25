import { sameSecret } from "@/lib/crypto";
import { log } from "@/lib/log";
import { settleDue } from "@/writes/settle";
import { reportSettled, type ChatDeps } from "./converse";

/**
 * The background job. The database's scheduler calls it every minute.
 *
 * It finishes TMS writes whose server died or ran out of time, and then tells the customers how it
 * went. Two calls at once do no harm: every write and every chat belongs to one worker at a time.
 */
export async function sweepHook(deps: ChatDeps & { secret?: string }, request: Request): Promise<Response> {
  const given = request.headers.get("authorization") ?? "";
  if (!deps.secret || !sameSecret(given, `Bearer ${deps.secret}`)) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }
  const settled = await settleDue(deps, { deadline: Date.now() + 40_000 });
  const reported = await reportSettled(deps, { deadline: Date.now() + 10_000 });
  if (settled.length > 0 || reported > 0) log.info("sweep.done", { settled: settled.length, reported });
  return Response.json({ settled: settled.length, reported });
}
