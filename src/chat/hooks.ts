import { and, eq, notExists } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/client";
import { conversations, shipments, tenants } from "@/db/schema";
import { log } from "@/lib/log";
import { TmsNoAnswer, TmsRejected } from "@/tms/errors";
import { ensureTenant } from "@/tms/tenants";
import { receiveMessage, startConversation } from "./converse";
import type { ChatDeps } from "./store";
import { ChatBusy } from "./lease";
import { noteTestRun } from "./test-runs";

/**
 * The two test hooks of the assignment. Paths, field names and replies are exactly the ones it names:
 *
 *   POST /api/eval/conversations                {"awb", "tms_api_key"} -> {"conversation_id", "messages": [{"text"}]}
 *   POST /api/eval/conversations/{id}/messages  {"text"}               -> {"messages": [{"text"}]}
 *
 * They use the same chat service as real customers. Nothing in it knows that it is being tested.
 * They need no login: the caller brings their own TMS key, and can only reach what belongs to it.
 */

export interface HookDeps extends ChatDeps {
  enabled: boolean;
}

/**
 * The hook must not answer before the TMS write is finished. Four minutes are enough to sit out the
 * TMS's one-minute rate limit more than once. The route itself may run for five.
 */
const BUDGET_MS = 240_000;

const startBody = z.object({
  awb: z.string().trim().min(1).max(100),
  tms_api_key: z.string().trim().min(1).max(500),
});
/** WhatsApp allows about 4,000 characters in one message. */
const messageBody = z.object({ text: z.string().max(4_000) });

export function startHook(deps: HookDeps, request: Request): Promise<Response> {
  return guard(deps, async () => {
    const body = startBody.safeParse(await json(request));
    if (!body.success) return problem(400, 'Send JSON like {"awb": "...", "tms_api_key": "..."}');
    const { awb, tms_api_key: apiKey } = body.data;

    const tenant = await ensureTenant(deps.db, { apiKey, kind: "eval", name: "Test run" });
    await noteTestRun(deps.db, tenant.id);
    try {
      const deadline = Date.now() + BUDGET_MS;
      const started = await startConversation(deps, { tenantId: tenant.id, awb, channel: "eval" }, { deadline });
      if (!started) return problem(404, "The TMS has no failed delivery for this awb");
      return Response.json({ conversation_id: started.conversationId, messages: started.messages.map((text) => ({ text })) });
    } catch (error) {
      if (!(error instanceof TmsRejected) || ![401, 403].includes(error.httpStatus)) throw error;
      await forget(deps.db, tenant.id);
      return problem(401, "The TMS does not accept this tms_api_key");
    }
  });
}

export function messageHook(deps: HookDeps, conversationId: string, request: Request): Promise<Response> {
  return guard(deps, async () => {
    const body = messageBody.safeParse(await json(request));
    if (!body.success) return problem(400, 'Send JSON like {"text": "..."}, with at most 4000 characters');

    // Real customers' chats cannot be reached from here, not even with a leaked id.
    const chat = z.uuid().safeParse(conversationId).success
      ? await deps.db.query.conversations.findFirst({
          where: and(eq(conversations.id, conversationId), eq(conversations.channel, "eval")),
          columns: { tenantId: true },
        })
      : undefined;
    if (!chat) return problem(404, "Unknown conversation");
    await noteTestRun(deps.db, chat.tenantId);
    const answer = await receiveMessage(deps, { conversationId, text: body.data.text }, { deadline: Date.now() + BUDGET_MS });
    if (!answer) return problem(404, "Unknown conversation");
    // The answer can take a while. The quiet minute begins now.
    await noteTestRun(deps.db, chat.tenantId);
    return Response.json({ messages: answer.messages.map((text) => ({ text })) });
  });
}

async function guard({ enabled }: HookDeps, work: () => Promise<Response>): Promise<Response> {
  if (!enabled) return problem(404, "The test hooks are switched off here (EVAL_HOOKS_ENABLED)");
  try {
    return await work();
  } catch (error) {
    if (error instanceof TmsNoAnswer) return problem(503, "The TMS does not answer. Please try again.");
    if (error instanceof ChatBusy) return problem(503, "The last message is still being answered. Please try again.");
    log.error("hook.failed", { error });
    return problem(500, "Something went wrong on our side");
  }
}

function problem(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

async function json(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

/** Removes a tenant whose key the TMS refused, unless we already hold parcels for it. */
async function forget(db: Db, tenantId: string): Promise<void> {
  const parcels = db.select({ id: shipments.id }).from(shipments).where(eq(shipments.tenantId, tenantId));
  await db.delete(tenants).where(and(eq(tenants.id, tenantId), notExists(parcels)));
}
