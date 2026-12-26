import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadCustomerChat, parcelOf } from "@/chat/customer";
import { db } from "@/db/client";
import { env } from "@/lib/env";
import { Phone } from "../phone";

/** Private like a letter: whoever has the link may read it, and no search engine should. */
export const metadata: Metadata = { title: { absolute: "Your delivery" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ChatPage({ params }: PageProps<"/chat/[token]">) {
  const { token } = await params;
  const { APP_ENCRYPTION_KEY, OPS_CONTACT } = env();
  const shipmentId = parcelOf(token, APP_ENCRYPTION_KEY);
  const chat = shipmentId && (await loadCustomerChat(db(), shipmentId));
  if (!chat) notFound();
  return (
    <main className="grid h-dvh sm:place-items-center sm:p-6">
      <div className="h-full min-h-0 w-full sm:max-h-[52rem] sm:max-w-md sm:overflow-hidden sm:rounded-2xl sm:shadow-xl sm:ring-1 sm:ring-line">
        <Phone token={token} initial={chat} contact={OPS_CONTACT} />
      </div>
    </main>
  );
}
