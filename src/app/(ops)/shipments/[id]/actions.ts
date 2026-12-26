"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { startCall } from "@/chat/call";
import * as desk from "@/chat/desk";
import { liveChat } from "@/chat/live";
import type { ChatDeps } from "@/chat/store";
import { log } from "@/lib/log";
import { requireUser } from "@/ops/session";
import { writeIntent, type WriteIntent } from "@/tms/types";

/**
 * The buttons of the conversation page. An action is an address that anybody can call, so each one checks the
 * login again. What a person may do, and when, is decided in src/chat/desk.ts.
 */
type Result = desk.DeskResult;
type Work = (deps: ChatDeps, user: desk.DeskUser, chatId: string) => Promise<Result>;

async function atDesk(chatId: string, work: Work): Promise<Result> {
  const user = await requireUser();
  if (!z.uuid().safeParse(chatId).success) return { ok: false, problem: "This chat does not exist." };
  try {
    return await work(liveChat(), user, chatId);
  } catch (error) {
    log.error("desk.failed", { conversation_id: chatId, error });
    return { ok: false, problem: "Something went wrong on our side. Please check the timeline before you try again." };
  } finally {
    refresh();
  }
}

const words = (form: FormData, name: string): string => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

export async function takeOver(chatId: string): Promise<Result> {
  return atDesk(chatId, desk.takeOver);
}

export async function letAgentCall(chatId: string): Promise<Result> {
  return atDesk(chatId, (deps, user, id) => startCall(deps, user.username, id));
}

export async function handBack(chatId: string): Promise<Result> {
  return atDesk(chatId, desk.handBack);
}

export async function sendMessage(chatId: string, form: FormData): Promise<Result> {
  const message = { text: words(form, "text"), isSure: form.has("isSure") };
  return atDesk(chatId, (deps, user, id) => desk.writeAsDesk(deps, user, id, message));
}

export async function closeChat(chatId: string, form: FormData): Promise<Result> {
  return atDesk(chatId, (deps, user, id) => desk.closeChat(deps, user, id, words(form, "note")));
}

export async function changeParcel(chatId: string, action: WriteIntent["action"], form: FormData): Promise<Result> {
  const [date, slot] = words(form, "when").split(" ");
  const { success, data: intent } = writeIntent.safeParse({
    action,
    date,
    slot,
    line1: words(form, "line1"),
    landmark: words(form, "landmark").trim() || null,
    city: words(form, "city"),
    pincode: words(form, "pincode").trim(),
    reason: words(form, "reason"),
  });
  if (!success) return { ok: false, problem: "Something is missing or not complete. Please check the form." };
  return atDesk(chatId, (deps, user, id) => desk.changeAsDesk(deps, user, id, intent));
}

export async function retryStuck(chatId: string): Promise<Result> {
  return atDesk(chatId, desk.retryStuck);
}

export async function giveUpStuck(chatId: string): Promise<Result> {
  return atDesk(chatId, desk.giveUpStuck);
}
