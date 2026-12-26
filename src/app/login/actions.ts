"use server";

import { ipAddress } from "@vercel/functions";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { opsUsers } from "@/db/schema";
import { sign } from "@/lib/crypto";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { countLoginTry, WAIT_MINUTES } from "@/ops/login-limit";
import { checkPassword } from "@/ops/password";
import { endSession, startSession } from "@/ops/session";

const login = z.object({
  username: z.string().trim().toLowerCase().min(1).max(100),
  password: z.string().min(1).max(200),
});

export interface Refused {
  error: string;
  /** What they typed, so they only have to correct the password. */
  username: string;
}

export async function signIn(_: Refused | null, form: FormData): Promise<Refused> {
  const input = login.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Please enter a username and a password.", username: "" };
  const { username, password } = input.data;

  const thisTry = await countLoginTry(db(), await visitor());
  if (!thisTry) {
    log.warn("login.too_many_tries");
    return { error: `Too many wrong passwords. Please wait ${WAIT_MINUTES} minutes.`, username };
  }
  const user = await db().query.opsUsers.findFirst({ where: eq(opsUsers.username, username) });
  const isRight = await checkPassword(password, user?.passwordHash);
  if (!user || !isRight) return { error: "This username and password do not match.", username };

  await thisTry.wasRight();
  await startSession(user.id);
  redirect("/shipments");
}

/** Tells visitors apart without keeping their IP address. Vercel sets it, so it cannot be made up. */
async function visitor(): Promise<string> {
  return sign(ipAddress(await headers()) ?? "local", "login-visitor", env().APP_ENCRYPTION_KEY);
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/login");
}
