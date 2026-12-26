import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { z } from "zod";
import { Tag } from "@/app/ui/tag";
import { db } from "@/db/client";
import { istDate, istTime, shortDay } from "@/lib/ist";
import {
  callText,
  CHAT_STATUS,
  heard,
  LANGUAGE_NAMES,
  maskPhone,
  parcelStatusText,
  reasonText,
  type Tone,
} from "@/ops/labels";
import { requireUser } from "@/ops/session";
import { loadStory, type StoryEntry } from "@/ops/story";

export const metadata: Metadata = { title: "Parcel timeline" };

export default async function ParcelPage({ params }: PageProps<"/shipments/[id]">) {
  await requireUser();
  const { id } = await params;
  const story = z.uuid().safeParse(id).success ? await loadStory(db(), id) : null;
  if (!story) notFound();
  const { shipment, failure, chat, entries, isTestRun } = story;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link href="/shipments" className="text-sm text-muted hover:text-ink">
          ← All conversations
        </Link>
        <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight">
          <span className="font-mono text-xl">{shipment.awb}</span>
          {chat && <Tag tone={CHAT_STATUS[chat.status].tone}>{CHAT_STATUS[chat.status].text}</Tag>}
          {isTestRun && <Tag tone="calm">Test run</Tag>}
        </h1>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <Timeline entries={entries} />
        <aside className="flex flex-col gap-5 rounded-lg border border-line bg-card p-5 text-sm lg:sticky lg:top-6">
          <Fact label="In the TMS now">
            {parcelStatusText(shipment.status)}
            {shipment.nextAttemptDate && shipment.status !== "NDR" && (
              <>
                <br />
                {shortDay(shipment.nextAttemptDate)}, {shipment.nextAttemptSlot}
              </>
            )}
          </Fact>
          {failure && (
            <Fact label="Why it failed">
              {reasonText(failure.reasonCode)}
              <br />
              <span className="text-muted">
                Courier: “{failure.courierRemark}” (attempt {failure.attemptNo})
              </span>
            </Fact>
          )}
          <Fact label="Customer">
            {shipment.customerName}
            <br />
            <span className="text-muted tabular-nums">{maskPhone(shipment.customerPhone)}</span>
            {chat && <span className="text-muted"> · {LANGUAGE_NAMES[chat.language]}</span>}
          </Fact>
          <Fact label="Address">
            {shipment.addressLine1}
            {shipment.landmark && <>, near {shipment.landmark}</>}
            <br />
            {shipment.city} {shipment.pincode}
          </Fact>
          <Fact label="Order">
            {shipment.brand}: {shipment.items.map((item) => item.name).join(", ")}
          </Fact>
          <Fact label="Payment">
            ₹{shipment.codAmount.toLocaleString("en-IN")}{" "}
            {shipment.paymentMode.startsWith("PREPAID") ? "online, payment link sent" : "cash on delivery"}
          </Fact>
          {shipment.optedOut && (
            <Fact label="Messages">
              <Tag tone="bad">Said STOP: never write again</Tag>
            </Fact>
          )}
        </aside>
      </div>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1 text-xs text-muted">{label}</div>
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

// --- The timeline -----------------------------------------------------------------------------------

function Timeline({ entries }: { entries: StoryEntry[] }) {
  const days = Map.groupBy(entries, (entry) => istDate(entry.at));
  return (
    <div className="flex flex-col gap-8">
      {[...days].map(([day, ofDay]) => (
        <section key={day}>
          <h2 className="mb-3 text-sm font-medium text-muted">{shortDay(day)}</h2>
          <ol className="flex flex-col">
            {ofDay.map((entry) => (
              <li key={entry.id} className="grid grid-cols-[4.5rem_1rem_1fr] gap-x-2">
                <time dateTime={entry.at.toISOString()} className="pt-0.5 font-mono text-xs leading-5 text-muted">
                  {istTime(entry.at)}
                </time>
                <span aria-hidden className="relative flex justify-center">
                  <span className="absolute inset-y-0 w-px bg-line" />
                  <span className={`relative mt-2 size-2 rounded-full ring-4 ring-paper ${DOTS[toneOf(entry)]}`} />
                </span>
                <div className="min-w-0 pb-4">
                  <Entry entry={entry} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

const DOTS: Record<Tone, string> = { good: "bg-good", wait: "bg-amber-500", bad: "bg-bad", calm: "bg-neutral-400" };

function toneOf(entry: StoryEntry): Tone {
  if (entry.type === "call") return callText(entry.call).tone === "good" ? "calm" : callText(entry.call).tone;
  if (entry.type === "message") return "calm";
  if (/confirmed$|resolved$/.test(entry.kind)) return "good";
  if (/unconfirmed$|saved$/.test(entry.kind)) return "wait";
  if (/rejected$|needs_human$/.test(entry.kind)) return "bad";
  return "calm";
}

function Entry({ entry }: { entry: StoryEntry }) {
  switch (entry.type) {
    case "event":
      return <p className="text-sm leading-6">{entry.summary}</p>;
    case "call": {
      const { method, route } = entry.call;
      return (
        <p className="font-mono text-xs leading-6 text-muted">
          {method} {route.replace("/v1", "")} <span className="text-ink">→ {callText(entry.call).text}</span>
        </p>
      );
    }
    case "message": {
      const isCustomer = entry.sender === "customer";
      return (
        <div className="flex max-w-xl flex-col gap-1.5">
          <p className="text-xs leading-6 text-muted">{{ customer: "Customer", agent: "Agent", ops: "Ops team" }[entry.sender]}</p>
          <p
            className={`rounded-lg px-3.5 py-2.5 text-[15px] leading-relaxed whitespace-pre-line ${
              isCustomer ? "bg-ink text-white" : "border border-line bg-card"
            }`}
          >
            {entry.text}
          </p>
          {entry.reading && (
            <p className="text-xs leading-5 text-muted">
              {entry.readBy === "ai" ? "Understood with AI" : "Understood"}: {heard(entry.reading).join(" · ") || "nothing"}. Rule:{" "}
              {entry.rule}.
            </p>
          )}
        </div>
      );
    }
  }
}
