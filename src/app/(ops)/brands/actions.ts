"use server";

import { refresh } from "next/cache";
import { STANDARD } from "@/agent/policy";
import type { DeskResult } from "@/chat/desk";
import { db } from "@/db/client";
import { log } from "@/lib/log";
import { savePolicy } from "@/ops/brands";
import { requireUser } from "@/ops/session";

export async function saveSettings(brand: string, form: FormData): Promise<DeskResult> {
  const user = await requireUser();
  const isBack = form.has("standard");
  const wish = isBack ? STANDARD : { tone: form.get("tone"), may: form.getAll("may"), languages: form.getAll("languages") };
  try {
    const problem = await savePolicy(db(), user, brand, wish);
    if (problem) return { ok: false, problem };
    return { ok: true, note: isBack ? "Back to the standard settings." : "Saved. It counts from the next message on." };
  } catch (error) {
    log.error("brands.save_failed", { brand, error });
    return { ok: false, problem: "Something went wrong on our side. Please try again." };
  } finally {
    refresh();
  }
}
