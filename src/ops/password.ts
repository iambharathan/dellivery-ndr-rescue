import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

/** Passwords are stored as slow, salted hashes (scrypt), so a leaked table does not give them away. */

const derive = promisify<string, Buffer, number, Buffer>(scrypt);
const HASH_BYTES = 32;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await derive(password, salt, HASH_BYTES);
  return `scrypt.${salt.toString("base64url")}.${hash.toString("base64url")}`;
}

/** Without a stored hash it does the same slow work, so the answer time does not tell who has a login. */
export async function checkPassword(password: string, stored: string | undefined): Promise<boolean> {
  const [, salt = "", hash = ""] = (stored ?? NOBODY).split(".");
  const given = await derive(password, Buffer.from(salt, "base64url"), HASH_BYTES);
  const expected = Buffer.from(hash, "base64url");
  return stored !== undefined && given.length === expected.length && timingSafeEqual(given, expected);
}

const NOBODY = `scrypt.${Buffer.alloc(16).toString("base64url")}.${Buffer.alloc(HASH_BYTES).toString("base64url")}`;
