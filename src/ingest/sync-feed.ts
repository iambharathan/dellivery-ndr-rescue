import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { feedState } from "@/db/schema";
import { log } from "@/lib/log";
import { FEED_PAGE_SIZE, type NdrPage, type TmsClient } from "@/tms/client";
import { TmsNoAnswer } from "@/tms/errors";
import { storeNdrs } from "./store-ndrs";

/**
 * Reads the feed of open failed deliveries.
 *
 * The list moves while we read it: a solved parcel leaves, and everything after it slides one place
 * towards page 1. New ones join at the end. Reading forwards, a parcel can slide from page 3 to
 * page 2 just after we finished page 2, and we would never see it.
 *
 * So we read BACKWARDS, from the last page to the first. Now a parcel can only slide towards the
 * pages we have not read yet. We may see it twice, which `storeNdrs` ignores, but we cannot miss it.
 *
 * Each run does one of two walks:
 * - A full walk reads every page: the first time, after an interrupted quick walk, and once a day.
 *   It remembers its next page, so a later run can continue it.
 * - A quick walk starts at the end and stops at the first page with nothing new.
 */

export interface SyncResult {
  walk: "full" | "quick" | "skipped";
  added: number;
  pagesRead: number;
  unreadableRows: number;
  /** False when the time ran out. The next run carries on. */
  complete: boolean;
}

export async function syncFeed(
  { db, tms }: { db: Db; tms: TmsClient },
  tenantId: string,
  { deadline }: { deadline: number },
): Promise<SyncResult> {
  const result: SyncResult = { walk: "skipped", added: 0, pagesRead: 0, unreadableRows: 0, complete: false };

  // One sync at a time per tenant. The lease runs out by itself if this server dies.
  await db.insert(feedState).values({ tenantId }).onConflictDoNothing();
  const [state] = await db
    .update(feedState)
    .set({ leaseUntil: new Date(deadline + 15_000) })
    .where(
      and(
        eq(feedState.tenantId, tenantId),
        or(isNull(feedState.leaseUntil), lt(feedState.leaseUntil, sql`now()`)),
      ),
    )
    .returning({
      nextPage: feedState.nextPage,
      lastTotal: feedState.lastTotal,
      full: sql<boolean>`${feedState.fullWalkNeeded}
        or ${feedState.lastFullWalkAt} < now() - interval '1 day'`,
    });
  if (!state) return result;

  const save = (values: Partial<typeof feedState.$inferInsert>) =>
    db.update(feedState).set(values).where(eq(feedState.tenantId, tenantId));
  const store = async (page: NdrPage): Promise<number> => {
    const added = await storeNdrs(db, tenantId, page.ndrs, "feed");
    result.added += added.length;
    result.pagesRead += 1;
    result.unreadableRows += page.unreadable;
    return added.length;
  };

  try {
    if (state.full) {
      result.walk = "full";
      let number = state.nextPage;
      if (number === null) {
        const last = await readLastPage(tms, state.lastTotal, deadline);
        await store(last.page);
        number = last.number - 1;
        await save({ fullWalkNeeded: true, nextPage: number, lastTotal: last.page.total });
      }
      while (number >= 1) {
        const page = await tms.listOpenNdrs(number, { deadline });
        await store(page);
        // If the list got shorter meanwhile, skip the pages that no longer exist.
        number = Math.min(number - 1, lastPageOf(page.total));
        await save({ nextPage: number });
      }
      await save({ fullWalkNeeded: false, nextPage: null, lastFullWalkAt: new Date() });
    } else {
      result.walk = "quick";
      const last = await readLastPage(tms, state.lastTotal, deadline);
      // From here on, stopping half-way would leave a gap behind the newest page. So we first note
      // that a full walk is needed, and take the note back when we are done.
      await save({ fullWalkNeeded: true, nextPage: null });
      let foundNew = (await store(last.page)) > 0;
      for (let number = last.number - 1; foundNew && number >= 1; number--) {
        foundNew = (await store(await tms.listOpenNdrs(number, { deadline }))) > 0;
      }
      await save({ fullWalkNeeded: false, lastTotal: last.page.total });
    }
    result.complete = true;
  } catch (error) {
    // Out of time, or the TMS is down. What we have read is saved, and the next run continues.
    if (!(error instanceof TmsNoAnswer)) throw error;
    log.warn("feed.interrupted", { tenant_id: tenantId, detail: error.detail, ...result });
  } finally {
    await save({ leaseUntil: null, ...(result.complete ? { lastSyncAt: new Date() } : {}) });
  }

  if (result.unreadableRows > 0) {
    log.error("feed.unreadable_rows", { tenant_id: tenantId, rows: result.unreadableRows });
  }
  return result;
}

function lastPageOf(total: number): number {
  return Math.max(1, Math.ceil(total / FEED_PAGE_SIZE));
}

/** Finds the end of the list. The total in each reply tells us where it is now. */
async function readLastPage(
  tms: TmsClient,
  lastTotal: number | null,
  deadline: number,
): Promise<{ number: number; page: NdrPage }> {
  let number = lastPageOf(lastTotal ?? 1);
  for (;;) {
    const page = await tms.listOpenNdrs(number, { deadline });
    const last = lastPageOf(page.total);
    if (last === number) return { number, page };
    number = last;
  }
}
