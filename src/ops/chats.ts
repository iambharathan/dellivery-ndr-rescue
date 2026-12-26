import { and, asc, count, desc, eq, exists, ilike, like, max, ne, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { LANGUAGES } from "@/agent/language";
import type { Db } from "@/db/client";
import { conversations, messages, ndrEvents, opsUsers, shipments, timelineEvents, tmsWrites } from "@/db/schema";

/** The list of conversations: which ones, in which order, and how many there are of each kind. */

/** The tabs above the list. Every chat is in exactly one of them. */
export const VIEWS = ["needs_person", "with_person", "agent", "solved", "ended"] as const;
export type View = (typeof VIEWS)[number];

export const CHANNELS = ["web", "demo", "eval"] as const;

/** What stands in the address bar. Anything that makes no sense there is ignored. */
const filters = z.object({
  view: z.enum(VIEWS).nullable().catch(null),
  reason: z.string().max(60).catch(""),
  language: z.enum(LANGUAGES).nullable().catch(null),
  brand: z.string().max(100).catch(""),
  channel: z.enum(CHANNELS).nullable().catch(null),
  search: z.string().trim().max(100).catch(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});
export type Filters = z.infer<typeof filters>;

export const readFilters = (query: Record<string, unknown>): Filters => filters.parse({ ...EMPTY, ...query });
const EMPTY = { view: null, reason: "", language: null, brand: "", channel: null, search: "", page: 1 };

export const PAGE_SIZE = 50;

/** A change that the TMS never answered clearly. It needs a person, even when the chat itself is over. */
const hasStuckWrite = (db: Db) =>
  exists(db.select().from(tmsWrites).where(and(eq(tmsWrites.shipmentId, conversations.shipmentId), eq(tmsWrites.status, "needs_human"))));

const viewOf = (db: Db) => sql<View>`case
  when ${conversations.handledBy} is not null then 'with_person'
  when ${conversations.status} = 'needs_human' or ${hasStuckWrite(db)} then 'needs_person'
  when ${conversations.status} = 'open' then 'agent'
  when ${conversations.status} = 'resolved' then 'solved'
  else 'ended' end`;

function matching({ reason, language, brand, channel, search }: Filters): SQL | undefined {
  const text = search.replace(/[%_\\]/g, "\\$&");
  return and(
    ne(conversations.status, "superseded"),
    reason ? eq(ndrEvents.reasonCode, reason) : undefined,
    language ? eq(conversations.language, language) : undefined,
    brand ? eq(shipments.brand, brand) : undefined,
    channel ? eq(conversations.channel, channel) : undefined,
    text
      ? or(
          ilike(shipments.awb, `%${text}%`),
          ilike(shipments.customerName, `%${text}%`),
          // The end of a phone number, as a customer would say it. Shorter ones match half the list.
          /^\d{4,}$/.test(text) ? like(shipments.customerPhone, `%${text}`) : undefined,
        )
      : undefined,
  );
}

export async function listChats(db: Db, wanted: Filters) {
  const view = viewOf(db);
  const last = db
    .select({ sender: messages.sender, text: messages.text })
    .from(messages)
    .where(eq(messages.conversationId, conversations.id))
    .orderBy(desc(messages.id))
    .limit(1)
    .as("last");
  /** Since when a person is needed. */
  const call = db
    .select({ at: max(timelineEvents.at).as("at") })
    .from(timelineEvents)
    .where(and(eq(timelineEvents.shipmentId, conversations.shipmentId), eq(timelineEvents.kind, "chat.needs_human")))
    .as("call");
  const waitingSince = sql<Date>`coalesce(${call.at}, ${conversations.updatedAt})`.mapWith(conversations.updatedAt);

  const [chats, counted] = await Promise.all([
    db
      .select({
        id: conversations.id,
        view,
        hasStuckWrite: sql<boolean>`${hasStuckWrite(db)}`,
        status: conversations.status,
        channel: conversations.channel,
        language: conversations.language,
        updatedAt: conversations.updatedAt,
        waitingSince,
        handledBy: opsUsers.username,
        lastSender: last.sender,
        lastText: last.text,
        shipmentId: shipments.id,
        awb: shipments.awb,
        brand: shipments.brand,
        customerName: shipments.customerName,
        parcelStatus: shipments.status,
        nextAttemptDate: shipments.nextAttemptDate,
        nextAttemptSlot: shipments.nextAttemptSlot,
        reasonCode: ndrEvents.reasonCode,
      })
      .from(conversations)
      .innerJoin(shipments, eq(shipments.id, conversations.shipmentId))
      .innerJoin(ndrEvents, eq(ndrEvents.id, conversations.ndrEventId))
      .leftJoin(opsUsers, eq(opsUsers.id, conversations.handledBy))
      .leftJoinLateral(last, sql`true`)
      .leftJoinLateral(call, sql`true`)
      .where(and(matching(wanted), wanted.view ? sql`${view} = ${wanted.view}` : undefined))
      // Whoever has waited longest for a person comes first. Everywhere else, the latest news does.
      .orderBy(wanted.view === "needs_person" ? asc(waitingSince) : desc(conversations.updatedAt), asc(conversations.id))
      .limit(PAGE_SIZE)
      .offset((wanted.page - 1) * PAGE_SIZE),
    db
      .select({ view, n: count() })
      .from(conversations)
      .innerJoin(shipments, eq(shipments.id, conversations.shipmentId))
      .innerJoin(ndrEvents, eq(ndrEvents.id, conversations.ndrEventId))
      .where(matching(wanted))
      .groupBy(sql`1`),
  ]);

  const counts = Object.fromEntries(VIEWS.map((name) => [name, counted.find((row) => row.view === name)?.n ?? 0])) as Record<View, number>;
  const all = Object.values(counts).reduce((sum, n) => sum + n, 0);
  return { chats, counts, all, total: wanted.view ? counts[wanted.view] : all };
}

export type ListedChat = Awaited<ReturnType<typeof listChats>>["chats"][number];

/** The address of the list with these filters. Other filters than now begin on the first page again. */
export function listAddress(now: Filters, change: Partial<Filters> = {}): string {
  const wanted = { ...now, page: 1, ...change };
  const query = Object.entries(wanted).filter(([name, value]) => value && !(name === "page" && value === 1));
  return `/shipments${query.length > 0 ? `?${new URLSearchParams(query.map(([name, value]) => [name, `${value}`]))}` : ""}`;
}

/** For the menu: how many customers are waiting for a person right now. */
export async function countWaiting(db: Db): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(conversations)
    .where(and(ne(conversations.status, "superseded"), sql`${viewOf(db)} = 'needs_person'`));
  return row?.n ?? 0;
}

/** What the filters can be set to: only brands and reasons that there are. */
export async function filterChoices(db: Db): Promise<{ brands: string[]; reasons: string[] }> {
  const rows = await db
    .selectDistinct({ brand: shipments.brand, reason: ndrEvents.reasonCode })
    .from(conversations)
    .innerJoin(shipments, eq(shipments.id, conversations.shipmentId))
    .innerJoin(ndrEvents, eq(ndrEvents.id, conversations.ndrEventId))
    .where(ne(conversations.status, "superseded"));
  const sorted = (values: string[]) => [...new Set(values)].toSorted();
  return { brands: sorted(rows.map((row) => row.brand)), reasons: sorted(rows.map((row) => row.reason)) };
}
