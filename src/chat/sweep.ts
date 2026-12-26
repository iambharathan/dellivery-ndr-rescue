import { sameSecret } from "@/lib/crypto";
import { log } from "@/lib/log";
import { ownTenant } from "@/tms/tenants";
import { settleDue } from "@/writes/settle";
import { endOldCalls } from "./call";
import { reportSettled } from "./changes";
import { releaseLeftChats } from "./desk";
import { followUp } from "./follow-up";
import { saveRun } from "./job-runs";
import { startNewChats } from "./new-chats";
import { endOptedOutChats } from "./opt-out";
import type { ChatDeps } from "./store";

/**
 * The background job. The database's scheduler calls it every minute.
 *
 * It finishes TMS writes whose server died or ran out of time, tells the customers how it went, writes to the
 * customers of new failed deliveries, and looks after those who do not answer, or whom nobody answers. Two calls
 * at once do no harm: every write and every chat belongs to one worker at a time.
 */
export async function sweepHook(
  deps: ChatDeps & { secret?: string; waitMinutes: number; tmsApiKey?: string },
  request: Request,
): Promise<Response> {
  const given = request.headers.get("authorization") ?? "";
  if (!deps.secret || !sameSecret(given, `Bearer ${deps.secret}`)) {
    return Response.json({ error: "Not allowed" }, { status: 401 });
  }
  const startedAt = Date.now();
  // Counted from the start, so the time that one step does not need is there for the next.
  const withinSeconds = (seconds: number) => ({ deadline: startedAt + seconds * 1000 });
  const settled = (await settleDue(deps, withinSeconds(25))).length;
  const reported = await reportSettled(deps, withinSeconds(30));
  const silenced = await endOptedOutChats(deps.db);
  const released = await releaseLeftChats(deps);
  const hungUp = await endOldCalls(deps);
  // Without a key of our own there is no feed to read, and only the test hooks bring parcels.
  const started = deps.tmsApiKey ? await startNewChats(deps, await ownTenant(deps.db, deps.tmsApiKey), withinSeconds(42)) : 0;
  const { reminded, handedOver } = await followUp(deps, { waitMinutes: deps.waitMinutes, ...withinSeconds(52) });

  const done = { settled, reported, silenced, released, hung_up: hungUp, started, reminded, handed_over: handedOver };
  if (Object.values(done).some((count) => count > 0)) log.info("sweep.done", done);
  await saveRun(deps.db, { tookMs: Date.now() - startedAt, done });
  return Response.json(done);
}
