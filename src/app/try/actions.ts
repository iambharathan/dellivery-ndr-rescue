"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { LANGUAGES } from "@/agent/language";
import { callMe, customerToken, parcelOf } from "@/chat/customer";
import type { DeskResult } from "@/chat/desk";
import { liveChat } from "@/chat/live";
import { startTestDelivery } from "@/chat/try-it";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { REASONS } from "./reasons";

/** The sandbox fails now and then, and then we ask again. */
const PATIENCE_MS = 25_000;

const choice = z.object({ reason: z.enum(REASONS.map(({ code }) => code)), language: z.enum(LANGUAGES) });

/** Makes a failed delivery in the TMS sandbox and opens its chat. Comes back only with a problem. */
export async function startTry(_: string | null, form: FormData): Promise<string> {
  const { success, data } = choice.safeParse(Object.fromEntries(form));
  if (!success) return "Please choose a reason and a language.";
  const { TMS_API_KEY: apiKey, APP_ENCRYPTION_KEY } = env();
  if (!apiKey) return "This site has no key for the TMS sandbox yet (TMS_API_KEY), so it cannot make a test delivery.";
  const started = await startTestDelivery(liveChat(), { apiKey, ...data }, { deadline: Date.now() + PATIENCE_MS }).catch((error) => {
    log.error("try.failed", { error });
    return { problem: "Something went wrong on our side. Please try again." };
  });
  if ("problem" in started) return started.problem;
  redirect(`/try/${customerToken(started.shipmentId, APP_ENCRYPTION_KEY)}`);
}

/** Without waiting until the agent gives up on the chat. */
export async function letAgentCallMe(token: string): Promise<DeskResult> {
  const shipmentId = parcelOf(token, env().APP_ENCRYPTION_KEY);
  if (!shipmentId) return { ok: false, problem: "This link is not valid." };
  try {
    return await callMe(liveChat(), shipmentId);
  } catch (error) {
    log.error("try.call_failed", { error });
    return { ok: false, problem: "Something went wrong on our side. Please try again." };
  } finally {
    refresh();
  }
}
