import { DrizzleQueryError } from "drizzle-orm/errors";
import { afterEach, describe, expect, it, vi } from "vitest";
import { log, maskFields, maskText } from "@/lib/log";

afterEach(() => vi.restoreAllMocks());

describe("masking in logs", () => {
  it.each([
    "9876543210",
    "+91 98765 43210",
    "+919876543210",
    "91-9876543210",
    "09876543210",
    "98765-43210",
  ])("hides the phone number %s", (phone) => {
    expect(maskText(`call ${phone} now`)).toBe("call [phone] now");
  });

  it("keeps AWBs, amounts, dates and ids readable", () => {
    const text = "DLV4951100000 booked 2026-12-26, COD 1649, tenant t4951c16c, 1766595600000 ms";
    expect(maskText(text)).toBe(text);
  });

  it("hides keys, passwords and e-mail addresses inside text", () => {
    expect(maskText("Authorization: Bearer tms_abc.123")).toBe("Authorization: Bearer [secret]");
    expect(maskText("postgres://user:hunter2@db.example/x")).toBe("postgres://user:[secret]@db.example/x");
    expect(maskText("write to ritu@example.com")).toBe("write to [email]");
  });

  it("hides personal fields by name, at any depth", () => {
    const masked = maskFields({
      awb: "DLV1",
      customer: { name: "Asha", phone: "9876543210", preferred_language: "hi" },
      rows: [{ addressLine1: "12 MG Road", landmark: "Temple", api_key: "k", status: "NDR" }],
    });
    expect(masked).toEqual({
      awb: "DLV1",
      customer: { name: "[masked]", phone: "[masked]", preferred_language: "hi" },
      rows: [{ addressLine1: "[masked]", landmark: "[masked]", api_key: "[masked]", status: "NDR" }],
    });
  });

  it("does not repeat the values of a failed database query", () => {
    const error = new DrizzleQueryError("insert into shipments values ($1)", ["Asha Rao"], new Error("disk full"));
    expect(error.message).toContain("Asha Rao"); // This is what would have been logged.
    expect(JSON.stringify(maskFields({ error }))).not.toContain("Asha Rao");
    expect(JSON.stringify(maskFields({ error }))).toContain("disk full");
  });

  it("applies to what is really printed", () => {
    const printed = vi.spyOn(console, "error").mockImplementation(() => {});
    log.error("test.event", { note: "from 9876543210", customer_name: "Asha" });
    const line = JSON.parse(printed.mock.calls[0]![0] as string);
    expect(line).toMatchObject({ level: "error", event: "test.event", note: "from [phone]", customer_name: "[masked]" });
  });
});
