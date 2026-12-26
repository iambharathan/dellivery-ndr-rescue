import { randomUUID } from "node:crypto";
import { and, asc, eq, exists, isNull, not, or } from "drizzle-orm";
import { loadCustomerChat, sayAsCustomer } from "@/chat/customer";
import { addToTimeline, type ChatDeps } from "@/chat/store";
import { conversations, ndrEvents, shipments, timelineEvents } from "@/db/schema";
import type { Sample } from "./samples";

/**
 * The TMS sandbox has parcels, but nobody who answers for them. So that the console shows a day's work, the sample
 * customers of the pilot pack answer here, in the chats that the agent has started from the feed.
 *
 * Only their words come from the pack. What the agent makes of them, and what the TMS then confirms, is as real as
 * everywhere else. And a line in the timeline of each parcel says that a script answers for the customer.
 */

const PLAYED = "sample.customer";

/** Finds every chat in which nobody has answered yet, and gives it a customer with the same problem and language. */
export async function* playCustomers(deps: ChatDeps, tenantId: string, samples: Sample[]): AsyncGenerator<{ awb: string; sample: Sample }> {
  const { db } = deps;
  const hasCustomer = exists(
    db
      .select()
      .from(timelineEvents)
      .where(
        and(
          eq(timelineEvents.shipmentId, conversations.shipmentId),
          // Also the silent ones, or they would get another chance every time.
          or(eq(timelineEvents.kind, "chat.customer"), eq(timelineEvents.kind, PLAYED)),
        ),
      ),
  );
  const waiting = await db
    .select({ chat: conversations, awb: shipments.awb, reason: ndrEvents.reasonCode })
    .from(conversations)
    .innerJoin(shipments, eq(shipments.id, conversations.shipmentId))
    .innerJoin(ndrEvents, eq(ndrEvents.id, conversations.ndrEventId))
    .where(
      and(
        eq(conversations.tenantId, tenantId),
        eq(conversations.channel, "web"),
        eq(conversations.status, "open"),
        isNull(conversations.handledBy),
        not(hasCustomer),
      ),
    )
    .orderBy(asc(conversations.createdAt));

  const byKind = Map.groupBy(samples, ({ reason_code, language }) => `${reason_code} ${language}`);
  for (const { chat, awb, reason } of waiting) {
    // Somebody with the same phone number may have said STOP in the meantime.
    const now = await db.query.conversations.findFirst({ where: eq(conversations.id, chat.id), columns: { status: true } });
    if (now?.status !== "open") continue;
    const alike = byKind.get(`${reason} ${chat.language}`);
    const sample = alike?.shift();
    if (!alike || !sample) continue;
    alike.push(sample); // For later, when everybody else of this kind has had their turn.

    const { conversation_id, customer_turns, gold } = sample;
    const isSilent = customer_turns.length === 0;
    const summary = isSilent ? `This sample customer never answers (${conversation_id})` : `A script answers for this customer, with the words of sample ${conversation_id}`;
    await db.transaction((tx) => addToTimeline(tx, chat, PLAYED, "script", summary));

    const say = (text: string) =>
      sayAsCustomer(deps, chat.shipmentId, { text, clientId: randomUUID() }, { deadline: Date.now() + 90_000 });
    for (const text of customer_turns) await say(text);
    // A new address or a payment link alone delivers nothing yet. They also take the slot that we offer next.
    if (gold.action === "address_update" || gold.action === "prepaid") {
      const tap = (await loadCustomerChat(db, chat.shipmentId))?.answers[0]?.answers[0];
      if (tap) await say(tap.says);
    }
    yield { awb, sample };
  }
}
