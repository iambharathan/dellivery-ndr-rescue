import { and, count, eq, gte, ne, sql } from "drizzle-orm";
import type { SecondReading } from "@/agent/combine";
import { askedPart, type Question } from "@/agent/state";
import type { Db } from "@/db/client";
import { aiCalls, PAUSED } from "@/db/schema";
import { log } from "@/lib/log";
import { mask } from "./mask";
import type { AskModel } from "./model";
import { toReading } from "./prompt";

/**
 * Reads the messages that our rules cannot read to the end: hide everything private, ask the model,
 * put the customer's own words back.
 *
 * Every call is written down with the masked text, the answer and the cost. So we can always show what
 * has left our server. Null means "no help today", and the rules go on alone.
 */
export type SecondReader = (message: {
  id: number;
  text: string;
  tenantId: string;
  conversationId: string;
  question: Question | null;
  /** Name, street, landmark and city of the parcel. Always hidden, even where they are everyday words. */
  parcel: string[];
}) => Promise<SecondReading | null>;

/** Of the calls of a day, for one TMS account. So the visitors of the public test page cannot use up the help of all others. */
const LARGEST_SHARE = 0.5;

export function secondReader({ db, ask, dailyLimit }: { db: Db; ask: AskModel; dailyLimit: number }): SecondReader {
  return async ({ id, text, tenantId, conversationId, question, parcel }) => {
    try {
      const today = await callsToday(db, tenantId);
      if (today.all >= dailyLimit || today.ofTenant >= dailyLimit * LARGEST_SHARE) {
        log.warn("ai.daily_limit", { limit: dailyLimit, tenant_id: tenantId, ...today });
        return null;
      }
      const masked = mask(text, { asked: askedPart(question), parcel });
      const { answer, ...call } = await ask(masked, question);
      await db.insert(aiCalls).values({ ...call, answer, tenantId, conversationId, messageId: id });
      if (!answer) {
        log.warn("ai.no_answer", { conversation_id: conversationId, outcome: call.outcome, latency_ms: call.latencyMs });
        return null;
      }
      return toReading(answer, masked, text);
    } catch (error) {
      // Reading better is a help, not a duty. The customer gets an answer in any case.
      log.error("ai.failed", { conversation_id: conversationId, error });
      return null;
    }
  };
}

/** A guard for the wallet: the site is public, and every message can cost money. */
async function callsToday(db: Db, tenantId: string): Promise<{ all: number; ofTenant: number }> {
  const [row] = await db
    .select({ all: count(), ofTenant: sql<number>`(count(*) filter (where ${eq(aiCalls.tenantId, tenantId)}))::int` })
    .from(aiCalls)
    .where(and(gte(aiCalls.at, sql`now() - interval '24 hours'`), ne(aiCalls.outcome, PAUSED)));
  return row!;
}
