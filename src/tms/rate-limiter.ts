import { sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { sleep } from "@/lib/sleep";
import { TmsNoAnswer } from "./errors";

export interface RateLimiter {
  /** Waits until one call may be sent and returns how long that took. Throws if it is past the deadline. */
  take(deadline: number): Promise<number>;
  /** The TMS said "too many requests": nobody sends anything for this long. */
  pause(ms: number): Promise<void>;
}

/**
 * The TMS allows 30 calls a minute per key, counted per clock minute (measured, see
 * docs/tms-findings.md). It counts failed calls too, so we count every call we send.
 *
 * Customers come first: background work (reading the feed) may only use part of the allowance, so
 * a customer's confirmation never waits behind a feed sync.
 */
export const TMS_LIMIT = { windowMs: 60_000, interactive: 30, background: 20 };

export type Lane = "interactive" | "background";

/**
 * Counts calls in Postgres, because several servers share one allowance.
 * One row per tenant, and one statement that either takes a place or changes nothing.
 */
export class PgRateLimiter implements RateLimiter {
  constructor(
    private readonly db: Db,
    private readonly tenantId: string,
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  async take(deadline: number): Promise<number> {
    const startedAt = Date.now();
    for (;;) {
      const waitMs = await this.tryTake();
      if (waitMs === 0) return Date.now() - startedAt;
      // Nothing was sent, so there is no doubt about what happened.
      if (Date.now() + waitMs > deadline) throw new TmsNoAnswer("RATE_LIMITED", false);
      // The small extra lets the TMS's clock tick over too, and spreads the workers out.
      await sleep(waitMs + 50 + Math.random() * 150);
    }
  }

  async pause(ms: number): Promise<void> {
    await this.db.execute(sql`
      update tms_rate_windows
      set blocked_until = greatest(blocked_until, now() + ${ms} * interval '1 millisecond')
      where tenant_id = ${this.tenantId}`);
  }

  /** Takes one place and returns 0, or returns how many milliseconds to wait. */
  private async tryTake(): Promise<number> {
    const now = Date.now();
    const window = Math.floor(now / this.windowMs);
    const taken = await this.db.execute(sql`
      insert into tms_rate_windows as w (tenant_id, window_index, used)
      values (${this.tenantId}, ${window}, 1)
      on conflict (tenant_id) do update set
        window_index = excluded.window_index,
        used = case when w.window_index = excluded.window_index then w.used + 1 else 1 end
      where (w.blocked_until is null or w.blocked_until <= now())
        and (w.window_index < excluded.window_index
             or (w.window_index = excluded.window_index and w.used < ${this.limit}))
      returning w.used`);
    if (taken.rows.length > 0) return 0;

    const { rows } = await this.db.execute<{ blocked_ms: number }>(sql`
      select ceil(extract(epoch from (blocked_until - now())) * 1000)::int as blocked_ms
      from tms_rate_windows where tenant_id = ${this.tenantId}`);
    const blockedMs = rows[0]?.blocked_ms ?? 0;
    return blockedMs > 0 ? blockedMs : (window + 1) * this.windowMs - now;
  }
}
