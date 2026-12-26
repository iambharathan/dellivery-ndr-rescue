import { eq, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { tenants, type Conversation } from "@/db/schema";

/**
 * Automatic tests talk to the agent over the test hooks, while people may be watching the same chats in the
 * console. Somebody who takes over a chat just to try the button would make that test fail. So nobody can
 * step into the chats of a test run before it has been quiet for a minute.
 */
const QUIET_SECONDS = 60;

/** The hooks call this whenever they are used. */
export async function noteTestRun(db: Db, tenantId: string): Promise<void> {
  await db.update(tenants).set({ lastTestAt: sql`now()` }).where(eq(tenants.id, tenantId));
}

/** Seconds until a person may write in this chat. 0 means now. */
export async function testRunSecondsLeft(db: Db, chat: Pick<Conversation, "channel" | "tenantId">): Promise<number> {
  if (chat.channel !== "eval") return 0;
  const [tenant] = await db
    .select({ quietFor: sql<number | null>`extract(epoch from now() - ${tenants.lastTestAt})::float8` })
    .from(tenants)
    .where(eq(tenants.id, chat.tenantId));
  return Math.max(0, Math.ceil(QUIET_SECONDS - (tenant?.quietFor ?? QUIET_SECONDS)));
}
