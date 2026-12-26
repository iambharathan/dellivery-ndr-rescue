import { describe, expect, it } from "vitest";
import { sweepHook } from "@/chat/sweep";
import { optOuts } from "@/db/schema";
import { createChatWorld } from "../support/chat";

const secret = "a-long-secret-only-for-tests";
const NOTHING = { settled: 0, reported: 0, silenced: 0, released: 0, hung_up: 0, started: 0, reminded: 0, handed_over: 0 };

async function createScheduler() {
  const world = await createChatWorld();
  const call = async (authorization?: string, configured: string | undefined = secret) => {
    const request = new Request("http://app/api/cron/sweep", {
      method: "POST",
      headers: authorization ? { authorization } : {},
    });
    const response = await sweepHook({ ...world.chatDeps, secret: configured, waitMinutes: 120 }, request);
    return { status: response.status, body: await response.json() };
  };
  /** A customer said yes, but the TMS was silent for as long as we could wait. */
  const unfinished = async () => {
    const chat = await world.start();
    world.tms.faults.next("POST", /reattempt/, "drop_after");
    world.tms.faults.randomly(1, { hang_before: 1 });
    expect(await chat.say("yes", { withinMs: 400 })).toContain("not confirmed");
    world.tms.faults.randomly(1, {});
    await world.minutesLater();
    return chat;
  };
  return { ...world, call, unfinished };
}

describe("the background sweep", () => {
  it("finishes what a chat could not, and tells the customer once", async () => {
    const scheduler = await createScheduler();
    const chat = await scheduler.unfinished();
    expect(await scheduler.call(`Bearer ${secret}`)).toEqual({ status: 200, body: { ...NOTHING, settled: 1, reported: 1 } });
    expect(chat.bookings()).toBe(1);
    expect((await chat.messages()).at(-1)).toMatchObject({ sender: "agent", text: expect.stringContaining("Done!") });
    expect(await scheduler.call(`Bearer ${secret}`)).toEqual({ status: 200, body: NOTHING });
  });

  it("does the work once when two calls overlap", async () => {
    const scheduler = await createScheduler();
    const chat = await scheduler.unfinished();
    const before = (await chat.messages()).length;
    await Promise.all([1, 2, 3].map(() => scheduler.call(`Bearer ${secret}`)));
    expect(chat.bookings()).toBe(1);
    // While one call looks at the chat, the others skip it. If it looked too early, the next minute
    // brings the message. But never two.
    await scheduler.call(`Bearer ${secret}`);
    expect(await chat.messages()).toHaveLength(before + 1);
  });

  it("looks after customers who do not answer, and after a STOP that is not finished", async () => {
    const scheduler = await createScheduler();
    const phone = (number: string) => ({ customer: { name: "Asha", phone: number, preferred_language: "en" } });
    const quiet = await scheduler.start(phone("9000000001"), "web");
    const stopped = await scheduler.start(phone("9000000002"), "web");
    await scheduler.db.insert(optOuts).values({ tenantId: scheduler.tenant.id, phone: "9000000002" });
    await scheduler.silentFor(121, quiet);
    expect((await scheduler.call(`Bearer ${secret}`)).body).toEqual({ ...NOTHING, reminded: 1, silenced: 1 });
    expect((await quiet.messages()).at(-1)!.text).toContain("reminder");
    expect(await stopped.messages()).toHaveLength(1);

    // The STOP itself was saved for the TMS, and nobody hears about it again.
    await scheduler.minutesLater();
    await scheduler.silentFor(121, quiet, stopped);
    expect((await scheduler.call(`Bearer ${secret}`)).body).toEqual({ ...NOTHING, settled: 1, handed_over: 1 });
    expect(stopped.truth().opted_out).toBe(true);
    expect(await stopped.messages()).toHaveLength(1);
  });

  it("does nothing for a caller without the secret, or when none is set", async () => {
    const scheduler = await createScheduler();
    const chat = await scheduler.unfinished();
    const before = (await chat.messages()).length;
    expect((await scheduler.call()).status).toBe(401);
    expect((await scheduler.call("Bearer wrong")).status).toBe(401);
    expect((await scheduler.call("Bearer undefined", "")).status).toBe(401);
    expect((await scheduler.call("Bearer ", "")).status).toBe(401);
    expect(await chat.messages()).toHaveLength(before);
  });
});
