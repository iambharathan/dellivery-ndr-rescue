import { and, asc, eq, exists, gt, isNotNull, lt, ne, not, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { conversations, ndrEvents, shipments, type Tenant } from "@/db/schema";
import { syncFeed } from "@/ingest/sync-feed";
import { log } from "@/lib/log";
import { openConversation } from "./converse";
import type { ChatDeps } from "./store";

/**
 * "Reach every NDR customer within 30 minutes of the failed attempt."
 *
 * The background job reads the end of the TMS feed every minute, and writes to everybody who is new there.
 * There is a webhook too, but Karan from the TMS team says: "it drops events sometimes, so poll anyway".
 */

/**
 * The day we connect an account, its feed is full of failures from the last days. The desk has those already, and
 * nobody wants a message about last Tuesday. So we begin with the ones that have just happened.
 */
const HOURS_BEFORE_WE_CAME = 2;

/** Whoever makes a test delivery (see try-it.ts) gets a chat at once. So that there are not two, we wait a moment here. */
const SECONDS_OLD = 30;

/** In one minute. A flood of failures must not hold up the customers who are already talking to us. */
const AT_ONCE = 50;

export async function startNewChats(deps: ChatDeps, tenant: Tenant, { deadline }: { deadline: number }): Promise<number> {
  const { db } = deps;
  await syncFeed({ db, tms: await deps.tmsFor(tenant.id) }, tenant.id, { deadline });

  const later = alias(ndrEvents, "later");
  const waiting = await db
    .select({ shipmentId: ndrEvents.shipmentId, ndrEventId: ndrEvents.id })
    .from(ndrEvents)
    .innerJoin(shipments, eq(shipments.id, ndrEvents.shipmentId))
    .where(
      and(
        eq(ndrEvents.tenantId, tenant.id),
        eq(ndrEvents.source, "feed"),
        gt(ndrEvents.attemptedAt, sql`${tenant.createdAt}::timestamptz - ${HOURS_BEFORE_WE_CAME} * interval '1 hour'`),
        lt(ndrEvents.attemptedAt, sql`now() - ${SECONDS_OLD} * interval '1 second'`),
        // Nobody has booked it or sent it back in the meantime.
        eq(shipments.status, "NDR"),
        // Only the last attempt counts.
        not(exists(db.select().from(later).where(and(eq(later.shipmentId, ndrEvents.shipmentId), gt(later.attemptedAt, ndrEvents.attemptedAt))))),
        not(
          exists(
            db
              .select()
              .from(conversations)
              .where(
                and(
                  eq(conversations.shipmentId, ndrEvents.shipmentId),
                  ne(conversations.status, "superseded"),
                  or(eq(conversations.ndrEventId, ndrEvents.id), isNotNull(conversations.handledBy)),
                ),
              ),
          ),
        ),
      ),
    )
    .orderBy(asc(ndrEvents.attemptedAt))
    .limit(AT_ONCE);

  let started = 0;
  for (const parcel of waiting) {
    if (Date.now() >= deadline) break;
    try {
      if (await openConversation(deps, { ...parcel, channel: "web", onlyIfNew: true })) started++;
    } catch (error) {
      // One bad parcel must not keep all the others waiting.
      log.error("chat.start_failed", { shipment_id: parcel.shipmentId, error });
    }
  }
  return started;
}
