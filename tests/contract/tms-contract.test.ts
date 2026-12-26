import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { sleep } from "@/lib/sleep";
import { parcelState, tmsNdr, tmsNdrPage } from "@/tms/types";
import { FakeTms } from "../../fake-tms/server";
import { deliveryDates, nextSunday } from "../support/dates";

/**
 * What we rely on the TMS to do, written as tests.
 *
 * `pnpm test` runs them against our fake TMS. `pnpm test:live` runs the same tests against the real
 * sandbox. Both must pass, so the fake that all other tests use behaves like the real thing.
 */
const live = process.env.TMS_CONTRACT === "live";
const fake = new FakeTms();
let baseUrl: string;
let apiKey: string;

beforeAll(async () => {
  if (live) {
    baseUrl = process.env.TMS_BASE_URL ?? "https://em6eedf3kv.ap-south-1.awsapprunner.com";
    apiKey = process.env.TMS_API_KEY ?? "";
    if (!apiKey) throw new Error("Set TMS_API_KEY in .env.local to test the live sandbox");
  } else {
    baseUrl = await fake.start();
    apiKey = fake.createTenant(120);
  }
});
afterAll(() => fake.stop());

interface Answer {
  status: number;
  code?: string;
  replayed: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- raw replies are the point here
  body: any;
}

/** One request. The live sandbox is flaky and limited, so 5xx, 429 and silence are simply repeated. */
async function call(method: "GET" | "POST", path: string, body?: unknown, key?: string, auth = apiKey): Promise<Answer> {
  for (;;) {
    const response = await fetch(baseUrl + path, {
      method,
      headers: {
        authorization: `Bearer ${auth}`,
        "content-type": "application/json",
        ...(key ? { "idempotency-key": key } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(6_000),
    }).catch(() => null);
    if (response?.status === 429) await sleep(Number(response.headers.get("retry-after") ?? 5) * 1000);
    if (!response || response.status === 429 || response.status >= 500) continue;
    const json = await response.json().catch(() => null);
    return {
      status: response.status,
      code: json?.error?.code,
      replayed: response.headers.get("idempotent-replay") === "true",
      body: json,
    };
  }
}

const freshParcel = async (reason = "CUSTOMER_NOT_REACHABLE"): Promise<string> =>
  (await call("POST", "/v1/sandbox/ndr", { reason_code: reason, language: "en", customer_name: "Contract Test" })).body
    .awb;
const read = async (awb: string) => (await call("GET", `/v1/shipments/${awb}`)).body;
const events = async (awb: string): Promise<string[]> =>
  (await read(awb)).timeline.map((e: { event: string }) => e.event);
const write = (awb: string, action: string, body: unknown, key: string = randomUUID()) =>
  call("POST", `/v1/shipments/${awb}/${action}`, body, key);

const [day1, day2] = deliveryDates(2) as [string, string];
const timeout = live ? 300_000 : 10_000;

describe(live ? "the live TMS sandbox" : "the fake TMS", { timeout }, () => {
  describe("the feed", () => {
    it("lists open failed deliveries, at most 50 a page, in a shape we can read", async () => {
      const first = await call("GET", "/v1/ndr?status=open&page=1&per_page=500");
      const page = tmsNdrPage.parse(first.body);
      expect(page).toMatchObject({ page: 1, per_page: 50, next_page: 2 });
      expect(page.data).toHaveLength(50);
      for (const row of page.data) tmsNdr.parse(row);

      const beyond = await call("GET", "/v1/ndr?status=open&page=9999&per_page=50");
      expect(beyond).toMatchObject({ status: 200, body: { data: [], next_page: null } });
    });

    it("adds new ones at the end, and drops them once they are booked", async () => {
      const awb = await freshParcel();
      const lastPage = async () => {
        const { total } = (await call("GET", "/v1/ndr?status=open&page=1&per_page=1")).body;
        const page = Math.ceil(total / 50);
        return (await call("GET", `/v1/ndr?status=open&page=${page}&per_page=50`)).body.data;
      };
      expect((await lastPage()).at(-1)).toMatchObject({ awb });

      await write(awb, "reattempt", { date: day1, slot: "evening" });
      expect((await lastPage()).map((n: { awb: string }) => n.awb)).not.toContain(awb);
    });

    it("finds one parcel by AWB, open or closed", async () => {
      const awb = await freshParcel("COD_NOT_READY");
      const find = async () => (await call("GET", `/v1/ndr?awb=${awb}`)).body.data;
      expect(await find()).toMatchObject([{ awb, reason_code: "COD_NOT_READY", status: "open" }]);
      await write(awb, "reattempt", { date: day1, slot: "evening" });
      expect(await find()).toMatchObject([{ awb, status: "closed" }]);
    });
  });

  describe("idempotency keys", () => {
    it("do a repeated request once, and mark the repeat", async () => {
      const awb = await freshParcel();
      const key = randomUUID();
      const first = await write(awb, "reattempt", { date: day1, slot: "evening" }, key);
      const second = await write(awb, "reattempt", { date: day1, slot: "evening" }, key);
      expect(parcelState.parse(first.body)).toMatchObject({ awb, nextAttempt: { date: day1, slot: "evening" } });
      expect(second).toMatchObject({ status: 200, replayed: true });
      expect((await events(awb)).filter((e) => e === "REATTEMPT_SCHEDULED")).toHaveLength(1);
    });

    it("silently ignore changed content under an old key", async () => {
      const awb = await freshParcel();
      const key = randomUUID();
      await write(awb, "reattempt", { date: day1, slot: "morning" }, key);
      const changed = await write(awb, "reattempt", { date: day1, slot: "evening" }, key);
      expect(changed).toMatchObject({ status: 200, replayed: true, body: { next_attempt: { slot: "morning" } } });
      expect((await read(awb)).next_attempt).toEqual({ date: day1, slot: "morning" });
    });

    it("are shared by all parcels of an account", async () => {
      const [one, two] = [await freshParcel(), await freshParcel()];
      const key = randomUUID();
      await write(one, "reattempt", { date: day1, slot: "evening" }, key);
      const wrong = await write(two, "reattempt", { date: day1, slot: "evening" }, key);
      expect(wrong).toMatchObject({ status: 200, replayed: true, body: { awb: one } });
      expect(await read(two)).toMatchObject({ status: "NDR", next_attempt: null });
    });

    it("do not remember a refused request", async () => {
      const awb = await freshParcel();
      const key = randomUUID();
      expect(await write(awb, "reattempt", { date: day1, slot: "night" }, key)).toMatchObject({ code: "BAD_SLOT" });
      expect(await write(awb, "reattempt", { date: day1, slot: "evening" }, key)).toMatchObject({ status: 200 });
    });

    it("count a new key as a new booking, which replaces the old one", async () => {
      const awb = await freshParcel();
      await write(awb, "reattempt", { date: day1, slot: "evening" });
      await write(awb, "reattempt", { date: day2, slot: "morning" });
      expect((await events(awb)).filter((e) => e === "REATTEMPT_SCHEDULED")).toHaveLength(2);
      expect((await read(awb)).next_attempt).toEqual({ date: day2, slot: "morning" });
    });
  });

  describe("changes", () => {
    it("refuse Sundays and dates outside today to three days ahead", async () => {
      const awb = await freshParcel();
      const on = async (date: string) => (await write(awb, "reattempt", { date, slot: "morning" })).code;
      expect(await on("2020-01-01")).toBe("BAD_DATE");
      expect(await on("2099-01-01")).toBe("BAD_DATE");
      expect(await on("tomorrow")).toBe("BAD_DATE");
      // Sunday is only inside the window from Thursday on. Before that, it is simply too far away.
      expect(["SUNDAY", "BAD_DATE"]).toContain(await on(nextSunday()));
    });

    it("to the address are checked, and do not book a delivery", async () => {
      const awb = await freshParcel("ADDRESS_ISSUE");
      const address = { line1: "B-12, MG Road", landmark: "Metro", city: "Bengaluru", pincode: "560038" };
      const code = async (change: object) => (await write(awb, "address", { ...address, ...change })).code;
      expect(await code({ pincode: "56003" })).toBe("BAD_PINCODE");
      expect(await code({ pincode: "560001" })).toBe("NOT_SERVICEABLE");
      expect(await code({ line1: "" })).toBe("BAD_ADDRESS");
      const saved = await write(awb, "address", address);
      expect(parcelState.parse(saved.body)).toMatchObject({ status: "NDR", nextAttempt: null, address });
    });

    it("to prepaid send a payment link, and do not book a delivery", async () => {
      const awb = await freshParcel("COD_NOT_READY");
      const { body } = await write(awb, "payment-mode", { mode: "prepaid" });
      expect(parcelState.parse(body)).toMatchObject({ status: "NDR", nextAttempt: null, paymentMode: "PREPAID_PENDING" });
      expect(body.payment_link).toContain(awb);
      expect(await events(awb)).toContain("PAYMENT_LINK_SENT");
    });

    it("made after a booking leave the booking alone, even an opt-out", async () => {
      const awb = await freshParcel("ADDRESS_ISSUE");
      const booked = { status: "REATTEMPT_SCHEDULED", next_attempt: { date: day1, slot: "evening" } };
      await write(awb, "reattempt", { date: day1, slot: "evening" });
      expect((await write(awb, "address", { line1: "B-12, MG Road", pincode: "560038" })).body).toMatchObject(booked);
      expect((await write(awb, "payment-mode", { mode: "prepaid" })).body).toMatchObject(booked);
      expect((await write(awb, "opt-out", {})).body).toMatchObject({ ...booked, opted_out: true });
    });

    it("to return a parcel leave the old booking on it, and allow a new one. We allow neither", async () => {
      const awb = await freshParcel("CUSTOMER_REFUSED");
      await write(awb, "reattempt", { date: day1, slot: "evening" });
      const returned = await write(awb, "rto", { reason: "Not ordered" });
      expect(returned.body).toMatchObject({ status: "RTO_CONFIRMED", next_attempt: { date: day1 } });
      expect(parcelState.parse(returned.body).nextAttempt).toBeNull();
      expect(await write(awb, "reattempt", { date: day2, slot: "evening" })).toMatchObject({ status: 200 });
    });

    it("are all refused after an opt-out", async () => {
      const awb = await freshParcel();
      expect((await write(awb, "opt-out", {})).body).toMatchObject({ opted_out: true, status: "NDR" });
      for (const [action, body] of [
        ["reattempt", { date: day1, slot: "evening" }],
        ["address", { line1: "1 MG Road", pincode: "560038" }],
        ["payment-mode", { mode: "prepaid" }],
        ["rto", { reason: "x" }],
      ] as const) {
        expect(await write(awb, action, body)).toMatchObject({ status: 409, code: "OPTED_OUT" });
      }
    });
  });

  describe("lookups and access", () => {
    it("know which pincodes are served", async () => {
      const check = async (pincode: string) => (await call("GET", `/v1/pincodes/${pincode}`)).body;
      expect(await check("560038")).toEqual({ pincode: "560038", valid: true, serviceable: true });
      expect(await check("560001")).toEqual({ pincode: "560001", valid: true, serviceable: false });
      expect(await check("56003")).toMatchObject({ valid: false, serviceable: false });
    });

    it("refuse a wrong key and an unknown parcel clearly", async () => {
      expect(await call("GET", "/v1/ndr", undefined, undefined, "wrong")).toMatchObject({ status: 401, code: "UNAUTHORIZED" });
      expect(await call("GET", "/v1/shipments/NOPE")).toMatchObject({ status: 404, code: "NOT_FOUND" });
    });
  });
});
