import { sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Conversation } from "@/db/schema";

/**
 * How many we rescued.
 *
 * Everything is counted from what the TMS has confirmed, and not from what a chat says about itself. One failed
 * delivery counts once, however often its chat was started. A parcel that fails again counts again.
 *
 *   contacted   we have written to the customer
 *   replied     the customer has written back
 *   resolved    the TMS has confirmed a new delivery slot or a return, because of this chat
 *   rescued     the TMS has confirmed a new delivery slot. If the customer changes their mind, the last word counts
 *   sent, ai    what has cost money in all these chats, see cost.ts
 */

const seconds = z.coerce.number().nullable();
const row = z.object({
  reason: z.string().nullable(),
  language: z.string().nullable(),
  brand: z.string().nullable(),
  contacted: z.coerce.number(),
  replied: z.coerce.number(),
  resolved: z.coerce.number(),
  rescued: z.coerce.number(),
  /** Resolved without anybody from the team in the chat. */
  by_agent: z.coerce.number(),
  /** Medians, in seconds. */
  to_resolve: seconds,
  to_contact: seconds,
  /** Contacted within 30 minutes of the failed attempt, out of `timed`. */
  in_time: z.coerce.number(),
  timed: z.coerce.number(),
  /** Messages that we have sent, and messages that the AI model has read for us, with their price in US dollars. */
  sent: z.coerce.number(),
  ai_calls: z.coerce.number(),
  ai_usd: z.coerce.number(),
});
export type Numbers = Omit<z.infer<typeof row>, "reason" | "language" | "brand">;

export const DIMENSIONS = ["reason", "language", "brand"] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export interface Report {
  total: Numbers;
  by: Record<Dimension, ({ name: string } & Numbers)[]>;
}

export async function countNumbers(
  db: Db,
  { channel = null, days = null }: { channel?: Conversation["channel"] | null; /** Only the last so many days. */ days?: number | null } = {},
): Promise<Report> {
  const { rows } = await db.execute(sql`
    with contacted as (
      select c.ndr_event_id, c.shipment_id,
        min(c.created_at) as contacted_at,
        (array_agg(c.channel order by c.created_at desc))[1] as channel,
        (array_agg(c.language order by c.created_at desc))[1] as language,
        bool_or(exists (select from messages m where m.conversation_id = c.id and m.sender = 'customer')) as has_replied,
        sum((select count(*) from messages m where m.conversation_id = c.id and m.sender <> 'customer')) as sent,
        sum(ai.calls) as ai_calls,
        sum(ai.usd) as ai_usd
      from conversations c
      cross join lateral (
        select count(*) filter (where outcome = 'answered') as calls, coalesce(sum(cost_usd), 0) as usd from ai_calls a where a.conversation_id = c.id
      ) ai
      where exists (select from messages m where m.conversation_id = c.id and m.sender = 'agent')
      group by c.ndr_event_id, c.shipment_id
    ),
    -- What happens to a parcel belongs to its last failure, until it fails again.
    periods as (
      select *, coalesce(lead(contacted_at) over (partition by shipment_id order by contacted_at), 'infinity') as ends_at
      from contacted
    ),
    failures as (
      select p.*, e.reason_code as reason, s.brand, e.attempted_at, outcome.action, outcome.settled_at,
        -- Nobody was late for a failure from before we were connected, and testers pick old ones on purpose.
        case when p.channel = 'eval' then p.contacted_at else greatest(e.attempted_at, account.created_at) end as clock_starts,
        exists (
          select from timeline_events t
          where t.shipment_id = p.shipment_id and t.kind = 'desk.taken_over' and t.at >= p.contacted_at and t.at < p.ends_at
        ) as had_person
      from periods p
      join ndr_events e on e.id = p.ndr_event_id
      join shipments s on s.id = p.shipment_id
      join tenants account on account.id = s.tenant_id
      left join lateral (
        select (array_agg(w.action order by w.settled_at desc))[1] as action, min(w.settled_at) as settled_at
        from tms_writes w
        where w.shipment_id = p.shipment_id and w.status = 'confirmed' and w.action in ('reattempt', 'rto')
          and w.created_at >= p.contacted_at and w.created_at < p.ends_at
      ) outcome on true
      where ${channel ? sql`p.channel = ${channel}` : sql`true`}
        and ${days ? sql`p.contacted_at > now() - ${days} * interval '1 day'` : sql`true`}
    )
    select reason, language, brand,
      count(*) as contacted,
      count(*) filter (where has_replied) as replied,
      count(action) as resolved,
      count(*) filter (where action = 'reattempt') as rescued,
      count(*) filter (where action is not null and not had_person) as by_agent,
      percentile_cont(0.5) within group (order by extract(epoch from settled_at - clock_starts)) filter (where action is not null) as to_resolve,
      percentile_cont(0.5) within group (order by extract(epoch from contacted_at - clock_starts)) filter (where channel <> 'eval') as to_contact,
      count(*) filter (where channel <> 'eval' and contacted_at - clock_starts <= interval '30 minutes') as in_time,
      count(*) filter (where channel <> 'eval') as timed,
      coalesce(sum(sent), 0) as sent,
      coalesce(sum(ai_calls), 0) as ai_calls,
      coalesce(sum(ai_usd), 0) as ai_usd
    from failures
    group by grouping sets ((), (reason), (language), (brand))
    order by contacted desc, reason, language, brand`);

  const counted = z.array(row).parse(rows);
  const total = counted.find((one) => DIMENSIONS.every((dimension) => one[dimension] === null))!;
  const of = (dimension: Dimension) => counted.flatMap((one) => (one[dimension] === null ? [] : [{ ...one, name: one[dimension] }]));
  return { total, by: { reason: of("reason"), language: of("language"), brand: of("brand") } };
}

/** "42%", or nothing to show when there is nothing to divide by. */
export const percent = (part: number, whole: number): string => (whole === 0 ? "–" : `${Math.round((100 * part) / whole)}%`);
