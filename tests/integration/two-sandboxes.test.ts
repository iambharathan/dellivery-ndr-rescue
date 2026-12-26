import { eq } from "drizzle-orm";
import { describe, expect, it, onTestFinished } from "vitest";
import { messageHook, startHook, type HookDeps } from "@/chat/hooks";
import { tenants } from "@/db/schema";
import { tmsAddresses, tmsForTenant } from "@/tms/tenants";
import { FakeTms } from "../../fake-tms/server";
import { createChatWorld } from "../support/chat";
import { FRIDAY } from "../support/pure-chat";

/** Two sandboxes, as in the assignment: both are running, and each knows only its own keys. A test run brings a key from the second one. */
async function createTwoSandboxes() {
  const { db, tms: first, baseUrl, tmsSettings, chatDeps } = await createChatWorld();
  const second = new FakeTms({ now: () => FRIDAY });
  const addresses = [baseUrl, await second.start()];
  onTestFinished(() => second.stop());
  const apiKey = second.createTenant();

  const deps: HookDeps = {
    ...chatDeps,
    enabled: true,
    tmsFor: (tenantId) => tmsForTenant(db, tenantId, "interactive", { ...tmsSettings, addresses }),
  };
  const post = async (hook: (request: Request) => Promise<Response>, body: unknown) => {
    const response = await hook(new Request("http://app/api/eval", { method: "POST", body: JSON.stringify(body) }));
    return { status: response.status, body: await response.json() };
  };
  return {
    db,
    first,
    second,
    apiKey,
    secondUrl: addresses[1]!,
    start: (key = apiKey, { awb } = second.addNdr(apiKey)) => post((r) => startHook(deps, r), { awb, tms_api_key: key }),
    say: (id: string, text: string) => post((r) => messageHook(deps, id, r), { text }),
    /** Every account but the one that each test world has anyway. */
    accounts: () => db.select().from(tenants).where(eq(tenants.kind, "eval")),
  };
}

describe("a TMS with two sandboxes", () => {
  it("knows both of them, whichever is in the settings, and leaves every other TMS alone", () => {
    const [now, before] = ["https://em6eedf3kv.ap-south-1.awsapprunner.com", "https://d2fx6o52qv8n2b.cloudfront.net"];
    expect(tmsAddresses(now)).toEqual([now, before]);
    expect(tmsAddresses(`${before}/`)).toEqual([now, before]);
    expect(tmsAddresses("https://tms.dellivery.example")).toEqual(["https://tms.dellivery.example"]);
  });

  it("finds the one that knows the key, and asks the other one only once", async () => {
    const { start, say, accounts, first, second, apiKey, secondUrl } = await createTwoSandboxes();
    const parcel = second.addNdr(apiKey);

    const { status, body } = await start(apiKey, parcel);
    expect(status).toBe(200);
    await say(body.conversation_id, "Please come tomorrow morning");
    expect((await say(body.conversation_id, "Yes, correct")).body.messages[0].text).toContain("Done!");
    expect(second.bookings(apiKey, parcel.awb)).toBe(1);

    expect((await start()).status).toBe(200);
    expect(first.strangers).toBe(1);
    expect(await accounts()).toMatchObject([{ tmsBaseUrl: secondUrl }]);
  });

  it("does not call a key wrong while one of them is down", async () => {
    const { start, second } = await createTwoSandboxes();
    second.faults.next("GET", /./, "error_before", 1_000);
    expect((await start()).status).toBe(503);

    second.faults.clear();
    expect((await start()).status).toBe(200);
  });

  it("says that a key is wrong when nobody knows it", async () => {
    const { start, accounts } = await createTwoSandboxes();
    expect((await start("nobody-knows-me")).status).toBe(401);
    expect(await accounts()).toEqual([]);
  });

  it("looks again when the saved address is not in use any more", async () => {
    const { db, start } = await createTwoSandboxes();
    await start();
    await db.update(tenants).set({ tmsBaseUrl: "http://127.0.0.1:1" }).where(eq(tenants.kind, "eval"));
    expect((await start()).status).toBe(200);
  });
});
