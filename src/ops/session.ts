import { createHmac, hkdfSync } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { db } from "@/db/client";
import { opsUsers } from "@/db/schema";
import { sameSecret } from "@/lib/crypto";
import { env } from "@/lib/env";

/**
 * Logins of the ops team. The cookie says who somebody is and until when, and carries our signature,
 * so nobody can write their own. The database then says whether that person still has access.
 */

const COOKIE = "ndr_session";
const HOURS = 12;

const ticket = z.object({ user: z.uuid(), until: z.number() });

export function seal(user: string, until: Date, secret: string): string {
  const body = Buffer.from(JSON.stringify({ user, until: until.getTime() })).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

/** The user's id, or null when the cookie is missing, changed or too old. */
export function unseal(sealed: string | undefined, now: Date, secret: string): string | null {
  const [body = "", signature = ""] = (sealed ?? "").split(".");
  if (!body || !sameSecret(signature, sign(body, secret))) return null;
  const { user, until } = ticket.parse(JSON.parse(Buffer.from(body, "base64url").toString("utf8")));
  return until > now.getTime() ? user : null;
}

/** Its own key, made from the app's one secret, so a signature can never be mistaken for anything else. */
function sign(body: string, secret: string): string {
  const key = Buffer.from(hkdfSync("sha256", Buffer.from(secret, "base64"), "", "ops-session", 32));
  return createHmac("sha256", key).update(body).digest("base64url");
}

export async function startSession(userId: string): Promise<void> {
  const until = new Date(Date.now() + HOURS * 60 * 60 * 1000);
  (await cookies()).set(COOKIE, seal(userId, until, env().APP_ENCRYPTION_KEY), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: until,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/** Asked at most once per request, however many parts of the page need it. */
export const currentUser = cache(async () => {
  const id = unseal((await cookies()).get(COOKIE)?.value, new Date(), env().APP_ENCRYPTION_KEY);
  if (!id) return null;
  const user = await db().query.opsUsers.findFirst({
    where: eq(opsUsers.id, id),
    columns: { id: true, username: true },
  });
  return user ?? null;
});

/** Every page and action that shows or changes customer data starts with this line. */
export async function requireUser() {
  return (await currentUser()) ?? redirect("/login");
}
