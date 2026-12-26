import { z } from "zod";
import { CALL_NEWS, loadCustomerChat, onThePhone, parcelOf, sayAsCustomer } from "@/chat/customer";
import { ChatBusy } from "@/chat/lease";
import { liveChat } from "@/chat/live";
import { pulse } from "@/chat/pulse";
import { db } from "@/db/client";
import { env } from "@/lib/env";
import { log } from "@/lib/log";

/** The customer's page asks here for news, and sends what they write or do. The signed link is the login. */
export const maxDuration = 60;

/** A customer looks at "typing…" for this long. What the TMS has not confirmed by then, the background job finishes. */
const PATIENCE_MS = 25_000;

const message = z.object({ id: z.uuid(), text: z.string().trim().min(1).max(1_000) });
/** They have picked up the phone, for example. */
const call = z.object({ call: z.enum(CALL_NEWS) });

type Context = RouteContext<"/api/chat/[token]">;

/** With `?seen=`, the answer is empty (204) as long as nothing is new. */
export async function GET(request: Request, { params }: Context): Promise<Response> {
  const shipmentId = parcelOf((await params).token, env().APP_ENCRYPTION_KEY);
  if (!shipmentId) return problem(404, "This link is not valid");
  const seen = new URL(request.url).searchParams.get("seen");
  if (seen && seen === (await pulse(db(), shipmentId))) return new Response(null, { status: 204 });
  return show(shipmentId);
}

export async function POST(request: Request, { params }: Context): Promise<Response> {
  const shipmentId = parcelOf((await params).token, env().APP_ENCRYPTION_KEY);
  if (!shipmentId) return problem(404, "This link is not valid");
  const { success, data } = z.union([message, call]).safeParse(await request.json().catch(() => null));
  if (!success) return problem(400, "A message has 1 to 1000 characters");
  const patience = { deadline: Date.now() + PATIENCE_MS };
  try {
    if ("call" in data) {
      await onThePhone(liveChat(), shipmentId, data.call, patience);
    } else {
      const outcome = await sayAsCustomer(liveChat(), shipmentId, { text: data.text, clientId: data.id }, patience);
      if (outcome === "too_many") return problem(429, "Too many messages. Please wait a few minutes");
    }
    return await show(shipmentId);
  } catch (error) {
    if (error instanceof ChatBusy) return problem(503, "The last message is still being answered");
    log.error("customer_chat.failed", { error });
    return problem(500, "Something went wrong on our side");
  }
}

async function show(shipmentId: string): Promise<Response> {
  const chat = await loadCustomerChat(db(), shipmentId);
  return chat ? Response.json(chat, { headers: { "cache-control": "no-store" } }) : problem(404, "There is no chat for this parcel");
}

const problem = (status: number, error: string): Response => Response.json({ error }, { status });
