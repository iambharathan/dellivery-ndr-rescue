import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { openConversation } from "@/chat/converse";
import { messageHook, startHook } from "@/chat/hooks";
import { ndrEvents, tenants, tmsCalls } from "@/db/schema";
import { createChatWorld } from "../support/chat";

/** Calls the hooks the way the evaluators do: JSON over HTTP, with their own TMS key. */
async function createEvaluator({ enabled = true } = {}) {
  const world = await createChatWorld();
  const apiKey = world.tms.createTenant();
  const deps = { ...world.chatDeps, enabled };
  const post = (body: unknown) =>
    new Request("http://app/api/eval", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
  const result = async (response: Response) => ({ status: response.status, body: await response.json() });
  return {
    ...world,
    apiKey,
    start: async (body: unknown) => result(await startHook(deps, post(body))),
    message: async (id: string, body: unknown) => result(await messageHook(deps, id, post(body))),
    keys: async () => (await world.db.select().from(tenants)).length,
  };
}

describe("the test hooks", () => {
  it("answer with exactly the fields of the assignment, and only after the TMS write", async () => {
    const evaluator = await createEvaluator();
    const { awb } = evaluator.tms.addNdr(evaluator.apiKey, { reason_code: "CUSTOMER_NOT_REACHABLE" });

    const started = await evaluator.start({ awb, tms_api_key: evaluator.apiKey });
    expect(started).toEqual({
      status: 200,
      body: { conversation_id: expect.stringMatching(/^[0-9a-f-]{36}$/), messages: [{ text: expect.any(String) }] },
    });

    const id = started.body.conversation_id;
    const readBack = await evaluator.message(id, { text: "Please come tomorrow morning" });
    expect(readBack).toEqual({ status: 200, body: { messages: [{ text: expect.stringContaining("Please check") }] } });

    // The reply to the booking is lost, as in the evaluators' TMS. We answer once it is certain.
    evaluator.tms.faults.next("POST", /reattempt/, "drop_after");
    const booked = await evaluator.message(id, { text: "Yes, correct" });
    expect(booked).toEqual({ status: 200, body: { messages: [{ text: expect.stringContaining("Done!") }] } });
    expect(evaluator.tms.shipment(evaluator.apiKey, awb).next_attempt).toEqual({ date: "2026-12-26", slot: "morning" });
    expect(evaluator.tms.bookings(evaluator.apiKey, awb)).toBe(1);
  });

  it("answer an empty list, not an error, when the agent must stay silent", async () => {
    const evaluator = await createEvaluator();
    const { awb } = evaluator.tms.addNdr(evaluator.apiKey);
    const { body } = await evaluator.start({ awb, tms_api_key: evaluator.apiKey });
    await evaluator.message(body.conversation_id, { text: "STOP" });
    expect(await evaluator.message(body.conversation_id, { text: "hello?" })).toEqual({ status: 200, body: { messages: [] } });
  });

  it("take an empty message for one we do not understand", async () => {
    const evaluator = await createEvaluator();
    const { awb } = evaluator.tms.addNdr(evaluator.apiKey);
    const { body } = await evaluator.start({ awb, tms_api_key: evaluator.apiKey });
    const answer = await evaluator.message(body.conversation_id, { text: "" });
    expect(answer.status).toBe(200);
    expect(answer.body.messages).toHaveLength(1);
  });

  it("do not exist unless they are switched on", async () => {
    const evaluator = await createEvaluator({ enabled: false });
    const { awb } = evaluator.tms.addNdr(evaluator.apiKey);
    expect((await evaluator.start({ awb, tms_api_key: evaluator.apiKey })).status).toBe(404);
    expect((await evaluator.message("00000000-0000-4000-8000-000000000000", { text: "hi" })).status).toBe(404);
  });

  it.each([
    ["no JSON", "awb=1"],
    ["a missing key", { awb: "DLV1" }],
    ["a number instead of text", { awb: 5, tms_api_key: "k" }],
  ])("refuse a start with %s", async (_, body) => {
    expect((await (await createEvaluator()).start(body)).status).toBe(400);
  });

  it("refuse a message without text, and one longer than any chat allows", async () => {
    const evaluator = await createEvaluator();
    const id = "00000000-0000-4000-8000-000000000000";
    for (const body of ["{", {}, { text: 5 }, { text: "x".repeat(4_001) }]) {
      expect((await evaluator.message(id, body)).status).toBe(400);
    }
  });

  it("know nothing about other parcels and other chats", async () => {
    const evaluator = await createEvaluator();
    expect((await evaluator.start({ awb: "DLV-NOBODY", tms_api_key: evaluator.apiKey })).status).toBe(404);
    expect((await evaluator.message("not-an-id", { text: "hi" })).status).toBe(404);
    expect((await evaluator.message("00000000-0000-4000-8000-000000000000", { text: "hi" })).status).toBe(404);
  });

  it("cannot be used to write into a real customer's chat", async () => {
    const evaluator = await createEvaluator();
    const parcel = await evaluator.parcel();
    const event = await evaluator.db.query.ndrEvents.findFirst({ where: eq(ndrEvents.shipmentId, parcel.id) });
    const real = await openConversation(evaluator.chatDeps, {
      shipmentId: parcel.id,
      ndrEventId: event!.id,
      channel: "web",
    });
    expect((await evaluator.message(real!.conversationId, { text: "yes" })).status).toBe(404);
    expect(evaluator.bookings(parcel)).toBe(0);
  });

  it("say clearly that the TMS key is wrong, and forget that key", async () => {
    const evaluator = await createEvaluator();
    const before = await evaluator.keys();
    const answer = await evaluator.start({ awb: "DLV1", tms_api_key: "made_up" });
    expect(answer).toEqual({ status: 401, body: { error: expect.stringContaining("tms_api_key") } });
    expect(await evaluator.keys()).toBe(before);
    expect(await evaluator.db.select().from(tmsCalls)).toEqual([]);
  });

  it("keep the customer's message out of the log when something breaks", async () => {
    const evaluator = await createEvaluator();
    const { awb } = evaluator.tms.addNdr(evaluator.apiKey);
    const { body } = await evaluator.start({ awb, tms_api_key: evaluator.apiKey });
    const printed = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = { ...evaluator.chatDeps, enabled: true, now: () => { throw new Error("broken clock at 9876543210"); } };
    const request = new Request("http://app", { method: "POST", body: JSON.stringify({ text: "Flat 302, Rose Apartments" }) });
    const answer = await messageHook(broken, body.conversation_id, request);
    const log = JSON.stringify(printed.mock.calls);
    printed.mockRestore();
    expect(answer.status).toBe(500);
    expect(log).toContain("hook.failed");
    expect(log).not.toMatch(/Rose|9876543210/);
  });
});
