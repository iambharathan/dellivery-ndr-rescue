import { and, asc, eq, ne } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { takeOver } from "@/chat/desk";
import { startNewChats } from "@/chat/new-chats";
import { sweepHook } from "@/chat/sweep";
import { conversations, messages, optOuts, shipments } from "@/db/schema";
import { syncFeed } from "@/ingest/sync-feed";
import { createChatWorld } from "../support/chat";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

async function createFeed() {
  const world = await createChatWorld();
  const { db, tms, apiKey, tenant, chatDeps: deps } = world;
  let phone = 9_000_000_000;
  /** A failed delivery that the TMS lists in its feed. */
  const fail = (minutes: number, language: string | null = "en", given: { awb?: string; phone?: string } = {}) =>
    tms.addNdr(apiKey, {
      ...(given.awb ? { awb: given.awb } : {}),
      attempted_at: minutesAgo(minutes),
      customer: { name: "Asha Rao", phone: given.phone ?? `${phone++}`, preferred_language: language },
    });
  return {
    ...world,
    fail,
    run: () => startNewChats(deps, tenant, { deadline: Date.now() + 10_000 }),
    /** The live chat about a parcel, with its messages. */
    async chatOf(awb: string) {
      const [row] = await db
        .select({ chat: conversations })
        .from(conversations)
        .innerJoin(shipments, eq(shipments.id, conversations.shipmentId))
        .where(and(eq(shipments.awb, awb), ne(conversations.status, "superseded")));
      if (!row) return null;
      const said = await db.select().from(messages).where(eq(messages.conversationId, row.chat.id)).orderBy(asc(messages.id));
      return { ...row.chat, said: said.map((message) => message.text) };
    },
  };
}

describe("new failures in the feed", () => {
  it("each get one message, in the customer's language, also when two jobs run at once", async () => {
    const { fail, run, chatOf, db } = await createFeed();
    const [tamil, english] = [fail(12, "ta"), fail(5, "en")];
    const started = await Promise.all([run(), run(), run()]);
    // While one job reads the feed, the others leave it alone.
    expect(started.reduce((a, b) => a + b)).toBe(2);
    expect(await run()).toBe(0);

    expect(await chatOf(tamil.awb)).toMatchObject({ channel: "web", status: "open", language: "ta", said: [expect.stringMatching(/வணக்கம்/)] });
    expect(await chatOf(english.awb)).toMatchObject({ language: "en", said: [expect.stringMatching(/^Hi Asha/)] });
    expect(await db.select().from(messages)).toHaveLength(2);
  });

  it("wait a moment, because somebody who has just made a test delivery gets its chat from there", async () => {
    const { fail, run, chatOf } = await createFeed();
    const [now, before] = [fail(0), fail(1)];
    expect(await run()).toBe(1);
    expect([await chatOf(now.awb), await chatOf(before.awb)]).toEqual([null, expect.objectContaining({ status: "open" })]);
  });

  it("are found among the old ones, which stay with the desk", async () => {
    const { fail, run, chatOf } = await createFeed();
    for (let i = 0; i < 70; i++) fail(60 * 24 + i);
    const fresh = fail(30);
    expect(await run()).toBe(1);
    expect(await chatOf(fresh.awb)).not.toBeNull();
  });

  it("do not get a message when somebody has settled them in the meantime", async () => {
    const { fail, run, db, tenant, client, chatOf } = await createFeed();
    const { awb } = fail(5);
    await syncFeed({ db, tms: client() }, tenant.id, { deadline: Date.now() + 10_000 });
    await db.update(shipments).set({ status: "REATTEMPT_SCHEDULED" });
    expect(await run()).toBe(0);
    expect(await chatOf(awb)).toBeNull();
  });

  it("are not written to after a STOP, whatever parcel it was about", async () => {
    const { fail, run, db, tenant, chatOf } = await createFeed();
    const { awb } = fail(5, "en", { phone: "9840012345" });
    await db.insert(optOuts).values({ tenantId: tenant.id, phone: "9840012345" });
    await run();
    expect(await chatOf(awb)).toMatchObject({ status: "opted_out", said: [] });
  });
});

describe("a parcel that fails a second time", () => {
  it("gets a new chat, and the old one ends", async () => {
    const { fail, run, chatOf, db } = await createFeed();
    const { awb } = fail(100);
    await run();
    const before = await chatOf(awb);
    fail(5, "en", { awb });
    expect(await run()).toBe(1);
    expect((await chatOf(awb))!.id).not.toBe(before!.id);
    expect(await db.query.conversations.findFirst({ where: eq(conversations.id, before!.id) })).toMatchObject({ status: "superseded" });
    expect(await run()).toBe(0);
  });

  it("waits while a person is talking to the customer", async () => {
    const { fail, run, chatOf, chatDeps, person, db } = await createFeed();
    const { awb } = fail(100);
    await run();
    const before = await chatOf(awb);
    await takeOver(chatDeps, await person("meera"), before!.id);
    fail(5, "en", { awb });
    expect(await run()).toBe(0);
    expect((await chatOf(awb))!.id).toBe(before!.id);
    // Now the person is done.
    await db.update(conversations).set({ handledBy: null });
    expect(await run()).toBe(1);
    expect((await chatOf(awb))!.id).not.toBe(before!.id);
  });
});

describe("the background job", () => {
  const secret = "a-long-secret-only-for-tests";
  const call = async (deps: Parameters<typeof sweepHook>[0]) => {
    const request = new Request("http://app/api/cron/sweep", { method: "POST", headers: { authorization: `Bearer ${secret}` } });
    return (await sweepHook(deps, request)).json() as Promise<{ started: number }>;
  };

  it("reads our own feed, and never that of a tester", async () => {
    const { fail, chatDeps, apiKey, tms, db } = await createFeed();
    fail(5);
    const deps = { ...chatDeps, secret, waitMinutes: 120 };
    // The tester's key is in the database, but it is not in our settings.
    expect((await call(deps)).started).toBe(0);
    expect(tms.requests).toEqual([]);

    const ours = tms.createTenant();
    expect((await call({ ...deps, tmsApiKey: ours })).started).toBe(0);
    tms.addNdr(ours, { attempted_at: minutesAgo(1) });
    expect((await call({ ...deps, tmsApiKey: ours })).started).toBe(1);
    // Nor does our key open theirs.
    expect(await db.select().from(conversations)).toHaveLength(1);
    expect((await call({ ...deps, tmsApiKey: apiKey })).started).toBe(1);
  });
});
