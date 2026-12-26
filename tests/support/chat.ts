import { and, asc, eq, inArray, sql } from "drizzle-orm";
import type { DeskUser } from "@/chat/desk";
import { conversations, messages, opsUsers, shipments, type Conversation, type Shipment } from "@/db/schema";
import { reportSettled } from "@/chat/changes";
import { receiveMessage, startConversation } from "@/chat/converse";
import type { ChatDeps } from "@/chat/store";
import { tmsForTenant } from "@/tms/tenants";
import { settleDue } from "@/writes/settle";
import type { FakeNdr } from "../../fake-tms/server";
import { FRIDAY } from "./pure-chat";
import { createWorld, type WorldOptions } from "./world";

export type TestChat = Awaited<ReturnType<Awaited<ReturnType<typeof createChatWorld>>["start"]>>;

/** Chats that run through everything: the brain, the database and the fake TMS. It is always Friday. */
export async function createChatWorld(options: WorldOptions = {}) {
  const world = await createWorld({ ...options, tms: { now: () => FRIDAY, ...options.tms } });
  const { db, tms, apiKey, tenant } = world;
  const deps: ChatDeps = {
    db,
    // Test runs over the API bring their own key, so the client depends on the tenant, as in the real app.
    tmsFor: (tenantId) => tmsForTenant(db, tenantId, "interactive", world.tmsSettings),
    backoff: { baseMs: 5, maxMs: 40 },
    now: () => FRIDAY,
  };

  const parcelOf = (awb: string): Promise<Shipment> =>
    db.query.shipments
      .findFirst({ where: and(eq(shipments.tenantId, tenant.id), eq(shipments.awb, awb)) })
      .then((parcel) => parcel!);

  /** Starts a chat about a parcel the TMS already knows. */
  async function startAgain(awb: string, channel: Conversation["channel"] = "eval") {
    const started = await startConversation(
      deps,
      { tenantId: tenant.id, awb, channel },
      { deadline: Date.now() + 10_000 },
    );
    if (!started) throw new Error(`The TMS does not know ${awb}`);
    const { conversationId } = started;
    return {
      awb,
      conversationId,
      opener: started.messages,
      /** Sends one customer message. The answers are joined, so a test can look for words in them. */
      async say(text: string, { withinMs = 10_000, using = deps }: { withinMs?: number; using?: ChatDeps } = {}) {
        const answer = await receiveMessage(using, { conversationId, text }, { deadline: Date.now() + withinMs });
        return answer!.messages.join("\n---\n");
      },
      row: async (): Promise<Conversation> =>
        (await db.query.conversations.findFirst({ where: eq(conversations.id, conversationId) }))!,
      messages: () =>
        db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(asc(messages.id)),
      parcel: () => parcelOf(awb),
      truth: () => tms.shipment(apiKey, awb),
      bookings: () => tms.bookings(apiKey, awb),
      timeline: async () => world.timeline(await parcelOf(awb)),
    };
  }

  return {
    ...world,
    chatDeps: deps,
    startAgain,
    /** Creates a failed delivery in the TMS and starts a chat about it. */
    start: (ndr: Partial<FakeNdr> = {}, channel?: Conversation["channel"]) => startAgain(tms.addNdr(apiKey, ndr).awb, channel),
    /** Somebody from the ops team. */
    async person(username: string): Promise<DeskUser> {
      const [user] = await db.insert(opsUsers).values({ username, passwordHash: "not needed here" }).returning();
      return { id: user!.id, username };
    },
    /** As if the person who has this chat had done nothing for so long. */
    async leftAloneFor(minutes: number, chat: { conversationId: string }): Promise<void> {
      await db
        .update(conversations)
        .set({ handledAt: sql`now() - ${minutes} * interval '1 minute'` })
        .where(eq(conversations.id, chat.conversationId));
    },
    /** As if nothing had happened in these chats for so long. */
    async silentFor(minutes: number, ...chats: { conversationId: string }[]): Promise<void> {
      await db
        .update(conversations)
        .set({ updatedAt: sql`now() - ${minutes} * interval '1 minute'` })
        .where(inArray(conversations.id, chats.map((chat) => chat.conversationId)));
    },
    /** The background job, some minutes later: finish open writes, then tell the customers. */
    async sweep({ withinMs = 10_000 } = {}): Promise<number> {
      await world.minutesLater();
      await db.update(conversations).set({ leaseToken: null, leaseUntil: null }).where(sql`true`);
      await settleDue(deps, { deadline: Date.now() + withinMs });
      return reportSettled(deps, { deadline: Date.now() + 10_000 });
    },
  };
}
