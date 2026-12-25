import { randomBytes } from "node:crypto";
import { connect } from "@/db/client";
import { opsUsers } from "@/db/schema";
import { env } from "@/lib/env";
import { hashPassword } from "@/ops/password";

/**
 * Creates a login for the console, or gives an existing one a new password:
 *   pnpm ops:user <username>         on this computer
 *   pnpm live:user <username>        on the live site
 * The password is made here and printed once. Only its hash is stored.
 */
const username = process.argv[2]?.trim().toLowerCase();
if (!username) {
  console.error("Usage: pnpm ops:user <username>");
  process.exit(1);
}
const password = randomBytes(9).toString("base64url");
const passwordHash = await hashPassword(password);
const { db, close } = connect(env().DATABASE_URL, 1);
await db
  .insert(opsUsers)
  .values({ username, passwordHash })
  .onConflictDoUpdate({ target: opsUsers.username, set: { passwordHash } });
await close();
console.log(`Login for the console\n  username: ${username}\n  password: ${password}`);
