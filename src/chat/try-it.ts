import { and, count, eq, gte, sql } from "drizzle-orm";
import type { Language } from "@/agent/language";
import type { Db } from "@/db/client";
import { conversations } from "@/db/schema";
import { TmsNoAnswer } from "@/tms/errors";
import { ownTenant } from "@/tms/tenants";
import { startConversation } from "./converse";
import type { ChatDeps } from "./store";

/**
 * The public "Be the customer" page: anybody can make a parcel whose delivery has just failed, and answer the agent.
 *
 * It is a real parcel in the TMS sandbox, and the chat runs through the same code as every other. Only STOP is
 * smaller: it covers this one parcel, because all test parcels of the sandbox share one phone number.
 */

/** For everybody together. The page needs no login, and every test delivery costs calls to the TMS. */
export const AT_MOST = { deliveries: 30, minutes: 10 };

/** The sandbox makes every test parcel for this brand. */
export const TEST_BRAND = "Wakefit";

/** Made up. */
const NAMES: Record<Language, string[]> = {
  en: ["Ananya Rao", "Rahul Menon", "Priya Nair", "David Pinto", "Kavya Shetty", "Nikhil Fernandes"],
  hinglish: ["Nisha Arora", "Rohit Verma", "Pooja Gupta", "Amit Yadav", "Simran Gill", "Vikas Chauhan"],
  hi: ["Sunita Devi", "Rakesh Prajapati", "Kiran Kushwaha", "Anil Maurya", "Geeta Joshi", "Manoj Pandey"],
  ta: ["Meena Subramanian", "Karthik Murugesan", "Lakshmi Selvam", "Senthil Pandian", "Divya Murugan", "Prakash Rajan"],
};

export async function startTestDelivery(
  deps: ChatDeps,
  { apiKey, reason, language }: { /** Of our own TMS account. */ apiKey: string; reason: string; language: Language },
  { deadline }: { deadline: number },
): Promise<{ shipmentId: string } | { problem: string }> {
  if (await isBusy(deps.db)) return { problem: "Many people are trying this right now. Please come back in a few minutes." };
  const tenant = await ownTenant(deps.db, apiKey);
  const tms = await deps.tmsFor(tenant.id);
  const names = NAMES[language];
  const customer_name = names[Math.floor(Math.random() * names.length)]!;
  try {
    const { awb } = await tms.createTestNdr({ reason_code: reason, language, customer_name }, { deadline });
    const started = await startConversation(deps, { tenantId: tenant.id, awb, channel: "demo" }, { deadline });
    if (!started) throw new Error(`The TMS does not know ${awb}, which it has just made`);
    return { shipmentId: started.shipmentId };
  } catch (error) {
    if (error instanceof TmsNoAnswer) return { problem: "The TMS sandbox does not answer right now. Please try again." };
    throw error;
  }
}

async function isBusy(db: Db): Promise<boolean> {
  const [recent] = await db
    .select({ count: count() })
    .from(conversations)
    .where(and(eq(conversations.channel, "demo"), gte(conversations.createdAt, sql`now() - ${AT_MOST.minutes} * interval '1 minute'`)));
  return recent!.count >= AT_MOST.deliveries;
}
