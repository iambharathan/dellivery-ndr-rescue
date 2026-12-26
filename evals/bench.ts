import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { openAi } from "@/ai/model";
import { secondReader } from "@/ai/second-reader";
import { receiveMessage, startConversation } from "@/chat/converse";
import type { ChatDeps } from "@/chat/store";
import { connect } from "@/db/client";
import { aiCalls, tenants } from "@/db/schema";
import { env } from "@/lib/env";
import { ensureTenant, tmsForTenant } from "@/tms/tenants";
import { parcelState } from "@/tms/types";
import { FakeTms } from "../fake-tms/server";
import type { Agent, Tms } from "./play";

/**
 * The whole agent in this process: the real code, the local database, the real AI model, and our fake TMS, which
 * has no limit of 30 calls a minute. So 300 chats take a minute and not an hour.
 *
 * Everything belongs to an account that is made for this run, and is deleted at the end.
 */
export interface Bench {
  agent: Agent;
  tms: Tms;
  /** What the AI model has read so far, and what that cost. */
  aiUsage(): Promise<{ calls: number; answered: number; costUsd: number }>;
}

export async function withBench<T>({ now, ai = true }: { now: Date; /** False: the rules alone. */ ai?: boolean }, work: (bench: Bench) => Promise<T>): Promise<T> {
  const { DATABASE_URL, OPENAI_API_KEY: apiKey, AI_MODEL: model } = env();
  const { db, close } = connect(DATABASE_URL, 20);
  const fake = new FakeTms({ now: () => now, rateLimit: 1_000_000 });
  const baseUrl = await fake.start();
  const tmsKey = fake.createTenant();
  const tenant = await ensureTenant(db, { apiKey: tmsKey, kind: "eval", name: `bench ${randomUUID().slice(0, 8)}` });
  try {
    const limit = { windowMs: 60_000, interactive: 1_000_000, background: 1_000_000 };
    const deps: ChatDeps = {
      db,
      tmsFor: (tenantId) => tmsForTenant(db, tenantId, "interactive", { addresses: [baseUrl], limit }),
      secondReader: ai && apiKey ? secondReader({ db, ask: openAi({ apiKey, model }), dailyLimit: Infinity }) : undefined,
      now: () => now,
    };
    const within = (seconds: number) => ({ deadline: Date.now() + seconds * 1000 });
    return await work({
      agent: {
        async start(awb) {
          const started = await startConversation(deps, { tenantId: tenant.id, awb, channel: "eval" }, within(60));
          if (!started) throw new Error(`The TMS does not know ${awb}`);
          return { id: started.conversationId, messages: started.messages };
        },
        async say(conversationId, text) {
          const answer = await receiveMessage(deps, { conversationId, text }, within(60));
          return answer?.messages ?? [];
        },
      },
      tms: {
        createNdr: async ({ reason_code, language, customer_name }) =>
          fake.addNdr(tmsKey, { reason_code, customer: { name: customer_name, phone: "9000000000", preferred_language: language } }),
        parcel: async (awb) => parcelState.parse(fake.shipment(tmsKey, awb)),
      },
      async aiUsage() {
        const calls = await db.query.aiCalls.findMany({ where: eq(aiCalls.tenantId, tenant.id), columns: { outcome: true, costUsd: true } });
        return {
          calls: calls.length,
          answered: calls.filter(({ outcome }) => outcome === "answered").length,
          costUsd: calls.reduce((sum, { costUsd }) => sum + (costUsd ?? 0), 0),
        };
      },
    });
  } finally {
    await db.delete(tenants).where(eq(tenants.id, tenant.id));
    await fake.stop();
    await close();
  }
}
