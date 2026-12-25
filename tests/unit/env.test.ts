import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllEnvs());

describe("configuration", () => {
  it("names the broken variable but never prints its value", async () => {
    vi.stubEnv("APP_ENCRYPTION_KEY", "my-real-secret-but-too-short");
    const { env } = await import("@/lib/env");
    expect(() => env()).toThrow(/APP_ENCRYPTION_KEY: must be 32 bytes/);
    try {
      env();
    } catch (error) {
      expect(String(error)).not.toContain("my-real-secret");
    }
  });

  it("treats an empty line in .env.local as not set", async () => {
    vi.stubEnv("TMS_API_KEY", "");
    const { env } = await import("@/lib/env");
    expect(env().TMS_API_KEY).toBeUndefined();
  });
});
