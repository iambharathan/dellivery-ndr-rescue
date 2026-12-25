import type { Metadata } from "next";
import Link from "next/link";
import { Tag } from "@/app/ui/tag";
import { db } from "@/db/client";
import { istDate, istTime, shortDay } from "@/lib/ist";
import { CHAT_STATUS, LANGUAGE_NAMES, parcelStatusText, reasonText } from "@/ops/labels";
import { requireUser } from "@/ops/session";
import { recentChats } from "@/ops/story";

export const metadata: Metadata = { title: "Conversations" };

export default async function ConversationsPage({ searchParams }: PageProps<"/shipments">) {
  await requireUser();
  const { awb } = await searchParams;
  const search = typeof awb === "string" ? awb.trim() : "";
  const chats = await recentChats(db(), { awb: search });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Conversations</h1>
        <form className="flex gap-2 text-sm" role="search">
          <input
            name="awb"
            defaultValue={search}
            placeholder="Search by AWB"
            aria-label="Search by AWB"
            className="w-56 rounded-md border border-line bg-card px-3 py-1.5"
          />
          <button className="rounded-md border border-line bg-card px-3 py-1.5 font-medium hover:border-ink">Search</button>
        </form>
      </div>

      {chats.length === 0 ? (
        <p className="rounded-lg border border-line bg-card p-8 text-center text-muted">
          {search ? `No conversation about a parcel with “${search}” in its AWB.` : "No conversations yet."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                {["Status", "Parcel", "Customer", "Why it failed", "Result in the TMS", "Last change"].map((title) => (
                  <th key={title} className="px-4 py-2.5 font-medium whitespace-nowrap">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {chats.map((chat) => (
                <tr key={chat.id} className="relative align-top hover:bg-paper">
                  <td className="px-4 py-3">
                    <Tag tone={CHAT_STATUS[chat.status].tone}>{CHAT_STATUS[chat.status].text}</Tag>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/shipments/${chat.shipmentId}`}
                      className="font-mono text-[13px] font-medium whitespace-nowrap after:absolute after:inset-0"
                    >
                      {chat.awb}
                    </Link>
                    <div className="mt-0.5 flex items-center gap-1.5 text-muted">
                      {chat.brand}
                      {chat.channel === "eval" && <Tag tone="calm">Test run</Tag>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {chat.customerName}
                    <div className="mt-0.5 text-muted">
                      {chat.city}, {LANGUAGE_NAMES[chat.language]}
                    </div>
                  </td>
                  <td className="px-4 py-3">{reasonText(chat.reasonCode)}</td>
                  <td className="px-4 py-3">
                    {parcelStatusText(chat.parcelStatus)}
                    {chat.nextAttemptDate && chat.parcelStatus !== "NDR" && (
                      <div className="mt-0.5 text-muted">
                        {shortDay(chat.nextAttemptDate)}, {chat.nextAttemptSlot}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted tabular-nums">
                    {shortDay(istDate(chat.updatedAt))}, {istTime(chat.updatedAt).slice(0, 5)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
