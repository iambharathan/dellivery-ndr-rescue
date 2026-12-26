import { count, eq, lt, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { loginFailures } from "@/db/schema";

/**
 * Against guessing passwords: after ten wrong ones, an address has to wait a quarter of an hour.
 *
 * Counted per address and not per username. One of our logins is public, and with a limit per username
 * anybody could lock everybody else out of it.
 */
const TRIES = 10;
export const WAIT_MINUTES = 15;

/**
 * Counts this try before the password is checked, so a hundred guesses sent at the same moment do not
 * all slip through. Returns null when there have been too many. Otherwise call `wasRight()` after the
 * right password: it takes this one try back, but not the wrong ones before it. If it did, a guesser
 * could sign in with the public login in between and start again from zero.
 */
export async function countLoginTry(db: Db, source: string): Promise<{ wasRight: () => Promise<void> } | null> {
  await db.delete(loginFailures).where(lt(loginFailures.at, sql`now() - ${WAIT_MINUTES} * interval '1 minute'`));
  const [counted] = await db.insert(loginFailures).values({ source }).returning({ id: loginFailures.id });
  const takeBack = async () => {
    await db.delete(loginFailures).where(eq(loginFailures.id, counted!.id));
  };
  const [tries] = await db.select({ n: count() }).from(loginFailures).where(eq(loginFailures.source, source));
  if (tries!.n <= TRIES) return { wasRight: takeBack };
  // Knocking on a closed door does not make the wait longer.
  await takeBack();
  return null;
}
