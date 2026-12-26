import { and, eq, notInArray, sql } from "drizzle-orm";
import type { Db, Tx } from "@/db/client";
import { conversations, optOuts, shipments, type Conversation, type Shipment } from "@/db/schema";
import { samePhoneKey } from "@/lib/phone";
import { requestWrite } from "@/writes/request";
import { addToTimeline, lockParcel } from "./store";

/**
 * Legal: "Customers who say STOP must not be messaged again."
 *
 * The TMS opts out one parcel. But the customer means us, and may have a second parcel on its way. So we
 * remember the phone number: all their other chats end at once, and no later parcel starts a new one.
 */

/**
 * In test runs, STOP covers only its own parcel. All parcels that the TMS sandbox makes share one phone
 * number, so the first STOP of a test would silence every test after it.
 */
const coversTheNumber = (channel: Conversation["channel"]) => channel === "web";

/** Belongs into the same transaction as the STOP itself. */
export async function rememberStop(tx: Tx, chat: Conversation, shipment: Shipment): Promise<void> {
  if (!coversTheNumber(chat.channel)) return;
  await tx
    .insert(optOuts)
    .values({ tenantId: chat.tenantId, phone: samePhoneKey(shipment.customerPhone) })
    .onConflictDoNothing();
}

/** Ask this before every message that the customer has not asked for. */
export async function hasSaidStop(db: Db | Tx, shipment: Shipment, channel: Conversation["channel"]): Promise<boolean> {
  if (shipment.optedOut) return true;
  // The TMS may need a while to confirm a STOP. Our own chat knows it at once.
  const stopped = await db.query.conversations.findFirst({
    where: and(eq(conversations.shipmentId, shipment.id), eq(conversations.status, "opted_out")),
    columns: { id: true },
  });
  if (stopped) return true;
  if (!coversTheNumber(channel)) return false;
  const stop = await db.query.optOuts.findFirst({
    where: and(eq(optOuts.tenantId, shipment.tenantId), eq(optOuts.phone, samePhoneKey(shipment.customerPhone))),
  });
  return stop !== undefined;
}

/**
 * Ends all chats with numbers that have said STOP. Called right after a STOP, and every minute by the
 * background job, in case a server died in between.
 */
export async function endOptedOutChats(db: Db): Promise<number> {
  const isLive = notInArray(conversations.status, ["opted_out", "superseded"]);
  const chats = await db
    .select({ chat: conversations })
    .from(conversations)
    .innerJoin(shipments, eq(shipments.id, conversations.shipmentId))
    .innerJoin(
      optOuts,
      and(
        eq(optOuts.tenantId, conversations.tenantId),
        // The same as samePhoneKey, in SQL.
        eq(optOuts.phone, sql`right(regexp_replace(${shipments.customerPhone}, '[^0-9]', '', 'g'), 10)`),
      ),
    )
    .where(and(eq(conversations.channel, "web"), isLive));

  let ended = 0;
  for (const { chat } of chats) {
    // One transaction and one locked parcel at a time, so two customers' STOPs cannot block each other.
    await db.transaction(async (tx) => {
      await lockParcel(tx, chat.shipmentId, chat.ndrEventId);
      const changed = await tx
        .update(conversations)
        .set({ status: "opted_out", accepted: null, handledBy: null, updatedAt: sql`now()` })
        .where(and(eq(conversations.id, chat.id), isLive))
        .returning({ id: conversations.id });
      if (changed.length === 0) return;
      await addToTimeline(tx, chat, "chat.opted_out", "agent", "Customer opted out in another chat: no more messages");
      await requestWrite(tx, { shipmentId: chat.shipmentId, intent: { action: "opt_out" }, requestedBy: "agent" });
      ended++;
    });
  }
  return ended;
}
