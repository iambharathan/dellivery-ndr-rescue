import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { checkPassword, hashPassword } from "@/ops/password";
import { seal, unseal } from "@/ops/session";

const secret = randomBytes(32).toString("base64");
const user = "5b0f3b52-3f1c-4a39-9d0c-6f0a0f0f0f0f";
const now = new Date("2026-12-25T15:00:00+05:30");
const later = new Date("2026-12-26T03:00:00+05:30");

describe("the login cookie", () => {
  it("says who it is until it runs out", () => {
    const cookie = seal(user, later, secret);
    expect(unseal(cookie, now, secret)).toBe(user);
    expect(unseal(cookie, later, secret)).toBeNull();
  });

  it("cannot be written or changed by anybody else", () => {
    const [body, signature] = seal(user, later, secret).split(".");
    const forged = Buffer.from(JSON.stringify({ user, until: later.getTime() + 1e10 })).toString("base64url");
    expect(unseal(`${forged}.${signature}`, now, secret)).toBeNull();
    expect(unseal(`${body}.`, now, secret)).toBeNull();
    expect(unseal(seal(user, later, randomBytes(32).toString("base64")), now, secret)).toBeNull();
    for (const rubbish of [undefined, "", ".", "a.b.c", "{}"]) expect(unseal(rubbish, now, secret)).toBeNull();
  });
});

describe("passwords", () => {
  it("are stored as salted hashes", async () => {
    const [one, two] = [await hashPassword("correct horse"), await hashPassword("correct horse")];
    expect(one).not.toBe(two);
    expect(one).not.toContain("correct horse");
    expect(await checkPassword("correct horse", one)).toBe(true);
    expect(await checkPassword("correct horsf", one)).toBe(false);
  });

  it("never match when there is no such user", async () => {
    expect(await checkPassword("", undefined)).toBe(false);
    expect(await checkPassword("anything", undefined)).toBe(false);
  });
});
