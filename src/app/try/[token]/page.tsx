import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone } from "@/app/chat/phone";
import { Timeline } from "@/app/ui/timeline";
import { isSilent } from "@/chat/call";
import { loadCustomerChat, parcelOf } from "@/chat/customer";
import { db } from "@/db/client";
import { env } from "@/lib/env";
import { policyText } from "@/ops/labels";
import { isByAPerson, loadStory, type StoryEntry } from "@/ops/story";
import { CallMe } from "../call-me";
import { IDEAS } from "../ideas";
import { REASONS } from "../reasons";

export const metadata: Metadata = { title: "Be the customer", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** The phone of a made-up customer, and beside it everything that happens because of what they write. */
export default async function TryPage({ params }: PageProps<"/try/[token]">) {
  const { token } = await params;
  const { APP_ENCRYPTION_KEY, OPS_CONTACT } = env();
  const shipmentId = parcelOf(token, APP_ENCRYPTION_KEY);
  if (!shipmentId) notFound();
  const [chat, story] = await Promise.all([loadCustomerChat(db(), shipmentId), loadStory(db(), shipmentId)]);
  // The timeline is for the team. Only here, where nothing is about a real customer, may everybody see it.
  if (!chat || story?.chat?.channel !== "demo") notFound();
  const { shipment, failure, entries, policy } = story;
  const reason = REASONS.find(({ code }) => code === failure?.reasonCode)?.text;
  const ownSettings = policyText(policy);
  const lastSender = entries.findLast((entry) => entry.type === "message")?.sender ?? null;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6 lg:h-dvh lg:min-h-[36rem] lg:flex-none">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">You are {shipment.customerName}</h1>
          <p className="text-sm text-muted">
            You ordered a {shipment.items.map((item) => item.name).join(", ")} from {shipment.brand} for ₹{shipment.codAmount.toLocaleString("en-IN")}.
            {reason && ` The delivery failed: ${reason.charAt(0).toLowerCase()}${reason.slice(1)}.`}
            {ownSettings && ` What ${shipment.brand} wants from the agent: ${ownSettings.charAt(0).toLowerCase()}${ownSettings.slice(1)}.`}
          </p>
        </div>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {!chat.call && isSilent(story.chat, lastSender) && <CallMe token={token} />}
          <Link href="/" className="underline underline-offset-4 hover:text-brand">
            New test delivery
          </Link>
          <Link href={`/shipments/${shipment.id}`} className="underline underline-offset-4 hover:text-brand">
            See it in the console
          </Link>
        </nav>
      </header>
      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[25rem_1fr]">
        <div className="h-[85dvh] overflow-hidden rounded-2xl shadow-md ring-1 ring-line lg:h-auto lg:min-h-0">
          <Phone token={token} initial={chat} contact={OPS_CONTACT} ideas={IDEAS} hasCompany />
        </div>
        <section className="group/chat flex min-h-0 flex-col rounded-2xl border border-line bg-card max-lg:max-h-[85dvh]">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line px-5 py-3.5">
            <h2 className="font-semibold">What happens behind it</h2>
            {chat.language !== "en" && (
              <label className="flex cursor-pointer items-center gap-1.5 text-sm text-muted">
                <input type="checkbox" name="english" defaultChecked className="accent-ink" />
                In English too
              </label>
            )}
          </div>
          {/* Turned around, so that it stays at the newest entry. */}
          <div tabIndex={0} role="log" aria-label="Timeline" className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto outline-offset-[-2px]">
            <Timeline entries={entries.map(withoutName)} />
          </div>
        </section>
      </div>
    </main>
  );
}

/** Anybody may open this page, and nobody there has to know who of the team it was. */
function withoutName(entry: StoryEntry): StoryEntry {
  const team = "Dellivery team";
  if (entry.type === "message" && entry.trace.by) return { ...entry, trace: { ...entry.trace, by: team } };
  if (entry.type === "event" && isByAPerson(entry)) return { ...entry, actor: team };
  return entry;
}
