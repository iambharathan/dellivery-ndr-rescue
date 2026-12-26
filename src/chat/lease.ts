import { randomUUID } from "node:crypto";
import { and, eq, notInArray, sql } from "drizzle-orm";
import type { Db, Tx } from "@/db/client";
import { conversations, type Conversation } from "@/db/schema";
import { sleep } from "@/lib/sleep";

/** If the server dies, the chat is free again this long after the deadline. */
const LEASE_MARGIN_MS = 15_000;

/** Another message of the same chat is still being answered. Try again. */
export class ChatBusy extends Error {
  override name = "ChatBusy";
}

/** Somebody else has taken over this chat, for example because it was started again. */
export class ChatLost extends Error {
  override name = "ChatLost";
}

/**
 * Lets one worker at a time answer a chat. "Yes" and "no, wait" sent within a second must be read
 * one after the other, or both would answer the same question.
 *
 * Returns null when there is no such chat.
 */
export async function withChat<T>(
  db: Db,
  conversationId: string,
  deadline: number,
  work: (chat: Conversation, token: string) => Promise<T>,
): Promise<T | null> {
  const token = randomUUID();
  for (;;) {
    const leaseMs = Math.max(0, deadline - Date.now()) + LEASE_MARGIN_MS;
    const [chat] = await db
      .update(conversations)
      .set({ leaseToken: token, leaseUntil: sql`now() + ${leaseMs} * interval '1 millisecond'` })
      .where(
        and(
          eq(conversations.id, conversationId),
          sql`(${conversations.leaseUntil} is null or ${conversations.leaseUntil} < now())`,
        ),
      )
      .returning();
    if (chat) {
      try {
        return await work(chat, token);
      } finally {
        await db.update(conversations).set({ leaseToken: null, leaseUntil: null }).where(mine(conversationId, token));
      }
    }
    const exists = await db.query.conversations.findFirst({
      where: eq(conversations.id, conversationId),
      columns: { id: true },
    });
    if (!exists) return null;
    if (Date.now() >= deadline) throw new ChatBusy(`Chat ${conversationId} is busy`);
    await sleep(100);
  }
}

/**
 * Changes the chat, but only while we still own it. And once a customer has said STOP, it stays that way:
 * a worker that is still busy with an older message can no longer open the chat again.
 */
export async function updateChat(
  tx: Tx,
  conversationId: string,
  token: string,
  values: Partial<Conversation>,
): Promise<Conversation> {
  const [chat] = await tx
    .update(conversations)
    // After STOP there is nothing left to do here, for nobody.
    .set({ ...values, ...(values.status === "opted_out" ? { handledBy: null } : {}), updatedAt: sql`now()` })
    .where(
      and(
        mine(conversationId, token),
        notInArray(conversations.status, values.status === "opted_out" ? ["superseded"] : ["superseded", "opted_out"]),
      ),
    )
    .returning();
  if (!chat) throw new ChatLost(`Chat ${conversationId} was taken over`);
  return chat;
}

const mine = (conversationId: string, token: string) =>
  and(eq(conversations.id, conversationId), eq(conversations.leaseToken, token));
