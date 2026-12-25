import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decrypt, encrypt, sameSecret } from "@/lib/crypto";

const key = randomBytes(32).toString("base64");

describe("stored TMS keys", () => {
  it("come back exactly, and never look the same twice", () => {
    const [a, b] = [encrypt("tms_secret", key), encrypt("tms_secret", key)];
    expect(decrypt(a, key)).toBe("tms_secret");
    expect(a).not.toBe(b);
    expect(a).not.toContain("tms_secret");
  });

  it("cannot be read with another key, or after being changed", () => {
    const sealed = encrypt("tms_secret", key);
    expect(() => decrypt(sealed, randomBytes(32).toString("base64"))).toThrow();
    const parts = sealed.split(".");
    parts[3] = Buffer.from("something else").toString("base64url");
    expect(() => decrypt(parts.join("."), key)).toThrow();
    expect(() => decrypt("plain text", key)).toThrow("Unknown encrypted value format");
  });
});

it("compares secrets, also when their lengths differ", () => {
  expect(sameSecret("Bearer abc", "Bearer abc")).toBe(true);
  expect(sameSecret("Bearer abd", "Bearer abc")).toBe(false);
  expect(sameSecret("", "Bearer abc")).toBe(false);
});
