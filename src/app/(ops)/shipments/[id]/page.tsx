import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { z } from "zod";
import { addressSoFar } from "@/agent/decide";
import { deliveryDays, slotProblem } from "@/agent/slots";
import { Conversation } from "@/app/ui/conversation";
import { Live } from "@/app/ui/live";
import { Tag } from "@/app/ui/tag";
import { Timeline } from "@/app/ui/timeline";
import { isSilent, whyNoCall } from "@/chat/call";
import { customerToken } from "@/chat/customer";
import { nextOfAgent } from "@/chat/desk";
import { factsOf } from "@/chat/facts";
import { liveChat } from "@/chat/live";
import { pulse } from "@/chat/pulse";
import { QUICK_REPLIES } from "@/chat/quick-replies";
import { translated } from "@/chat/store";
import { db } from "@/db/client";
import type { Conversation as Chat, TmsWrite } from "@/db/schema";
import { env } from "@/lib/env";
import { shortDay } from "@/lib/ist";
import { CHANNEL_NAMES, LANGUAGE_NAMES, maskPhone, parcelStatusText, policyText, reasonText, standing } from "@/ops/labels";
import { requireUser } from "@/ops/session";
import { chatOnly, loadStory, type Story } from "@/ops/story";
import { SLOTS } from "@/tms/types";
import { describe } from "@/writes/intent";
import { stuckWrites } from "@/writes/stuck";
import { AddressForm, BookForm, Composer, HandBack, LetAgentCall, OptOutForm, PrepaidForm, ReturnForm, StuckForm, TakeOver, type SlotChoice } from "./desk";

export const metadata: Metadata = { title: "Conversation" };

/** For the buttons on this page: a person waits up to 30 seconds for the TMS. */
export const maxDuration = 60;

export default async function ParcelPage({ params, searchParams }: PageProps<"/shipments/[id]">) {
  const user = await requireUser();
  const [{ id }, { show }] = await Promise.all([params, searchParams]);
  if (!z.uuid().safeParse(id).success) notFound();
  // The pulse first. Whatever changes while we read the rest makes the browser ask again.
  const seen = await pulse(db(), id);
  const story = await loadStory(db(), id);
  if (!story) notFound();
  const { shipment, chat, handler, entries } = story;
  const stuck = await stuckWrites(db(), shipment.id);
  const isTimeline = show === "timeline";
  const isMine = handler?.id === user.id;
  const lastSender = entries.findLast((entry) => entry.type === "message")?.sender ?? null;
  const status = chat && standing({ status: chat.status, handledBy: handler?.username ?? null, hasStuckWrite: stuck.length > 0, lastSender });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Link href="/shipments" className="w-fit text-sm text-muted hover:text-ink">
          ← Conversations
        </Link>
        <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight">
          {shipment.customerName}
          {status && <Tag tone={status.tone}>{status.text}</Tag>}
        </h1>
        <p className="text-sm text-muted">
          <span className="font-mono text-[13px]">{shipment.awb}</span>
          {chat && `, ${LANGUAGE_NAMES[chat.language]}`}
          {chat && chat.channel !== "web" && `, ${CHANNEL_NAMES[chat.channel].toLowerCase().replace("api", "API")}`}
          {chat && chat.channel !== "eval" && (
            <a
              href={`/chat/${customerToken(shipment.id, env().APP_ENCRYPTION_KEY)}`}
              target="_blank"
              className="ml-4 underline underline-offset-4 hover:text-ink"
            >
              See it as the customer
            </a>
          )}
        </p>
      </div>

      {chat && stuck.length > 0 && <Stuck chat={chat} writes={stuck} />}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <section
          className={`group/chat flex min-w-0 flex-col rounded-lg border border-line bg-card ${isTimeline ? "" : "h-[calc(100dvh-14rem)] min-h-[34rem]"}`}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-5 pt-3 text-sm">
            <Tab href={`/shipments/${id}`} isOpen={!isTimeline}>
              Conversation
            </Tab>
            <Tab href={`/shipments/${id}?show=timeline`} isOpen={isTimeline}>
              Full timeline
            </Tab>
            <span className="ml-auto flex items-center gap-4 pb-2.5">
              {chat && chat.language !== "en" && (
                <label className="flex cursor-pointer items-center gap-1.5 text-muted">
                  <input type="checkbox" name="english" defaultChecked={chat.language === "ta"} className="accent-ink" />
                  In English too
                </label>
              )}
              <Live seen={seen} parcel={id} />
            </span>
          </div>
          {isTimeline ? (
            <Timeline entries={entries} />
          ) : (
            <>
              {/* Turned around, so that it opens at the last message and stays there when a new one comes. */}
              <div tabIndex={0} role="log" aria-label="Messages" className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
                <Conversation entries={chatOnly(entries)} />
              </div>
              {chat && (
                <div className="border-t border-line px-5 py-4">
                  {isMine ? <MyChat chat={chat} story={story} /> : <NotMyChat chat={chat} handler={handler?.username ?? null} canCall={isSilent(chat, lastSender)} />}
                </div>
              )}
            </>
          )}
        </section>
        <aside className="flex flex-col gap-6">
          {chat && isMine && <Desk chat={chat} story={story} />}
          <Parcel story={story} />
        </aside>
      </div>
    </div>
  );
}

function Tab({ href, isOpen, children }: { href: string; isOpen: boolean; children: string }) {
  return (
    <Link
      href={href}
      aria-current={isOpen ? "page" : undefined}
      className={`-mb-px border-b-2 pb-2.5 ${isOpen ? "border-ink font-medium" : "border-transparent text-muted hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}

// --- Who answers the customer -----------------------------------------------------------------------

function NotMyChat({ chat, handler, canCall }: { chat: Chat; handler: string | null; /** The customer does not answer the agent. */ canCall: boolean }) {
  if (chat.status === "opted_out") return <p className="text-sm text-muted">This customer said STOP. Nobody can write to them again.</p>;
  const isUrgent = chat.status === "needs_human" && !handler;
  const who = handler
    ? `${handler} has this chat and answers the customer.`
    : isUrgent
      ? "This customer needs a person."
      : chat.status === "open"
        ? "The agent answers this customer."
        : "This chat is over. If the customer writes again, the agent answers.";
  return (
    <div className="flex flex-col gap-3">
      <TakeOver chatId={chat.id} isUrgent={isUrgent}>
        {who}
      </TakeOver>
      {canCall && chat.channel !== "eval" && <LetAgentCall chatId={chat.id} problem={whyNoCall(chat, new Date())} />}
    </div>
  );
}

function MyChat({ chat, story }: { chat: Chat; story: Story }) {
  const last = story.entries.findLast((entry) => entry.type === "message");
  const suggestion = last?.type === "message" && last.sender === "customer" ? (last.trace.suggestion ?? null) : null;
  return (
    <div className="flex flex-col gap-3">
      {chat.state.isWrongPerson && (
        <p className="rounded-md bg-bad-soft px-3.5 py-2.5 text-sm text-bad">
          This phone belongs to somebody else. Please do not write anything about the order here.
        </p>
      )}
      <Composer
        chatId={chat.id}
        suggestion={suggestion}
        quickReplies={QUICK_REPLIES.map(({ label, text }) => ({ label, text: text[chat.language] }))}
      />
    </div>
  );
}

function Stuck({ chat, writes }: { chat: Chat; writes: TmsWrite[] }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-bad bg-card p-5 text-sm">
      <h2 className="font-semibold text-bad">The TMS gave no clear answer</h2>
      <p>
        {writes.map(describe).join(". ")}. Nobody knows if this was done, so nothing else can change on this parcel. Both buttons look at the
        parcel in the TMS first, so nothing is booked twice.
      </p>
      <StuckForm chatId={chat.id} canGiveUp={writes.every((write) => write.action !== "opt_out")} />
    </section>
  );
}

// --- What a person can do ---------------------------------------------------------------------------

async function Desk({ chat, story: { shipment, failure } }: { chat: Chat; story: Story }) {
  const now = new Date();
  const { draft } = chat.state;
  const choices: SlotChoice[] = deliveryDays(now)
    .map((date) => ({
      day: shortDay(date),
      slots: SLOTS.filter((slot) => !slotProblem({ date, slot }, now)).map((slot) => ({ value: `${date} ${slot}`, text: slot })),
    }))
    .filter(({ slots }) => slots.length > 0);
  // What the customer has already said in the chat is filled in.
  const wanted = choices
    .flatMap(({ slots }) => slots.map(({ value }) => value))
    .find((value) => (draft.date || draft.slot) && value.startsWith(draft.date ?? "") && value.endsWith(draft.slot ?? ""));
  const onFile = { line1: shipment.addressLine1, landmark: shipment.landmark, city: shipment.city, pincode: shipment.pincode };
  const { landmark, ...rest } = failure ? addressSoFar(chat.state, await factsOf(db(), chat, shipment, failure)) : onFile;
  const address = { ...rest, landmark: landmark ?? "" };
  const isReturning = shipment.status.startsWith("RTO");
  const isPrepaid = shipment.paymentMode.startsWith("PREPAID");

  return (
    <>
      <Card title="You have this chat">
        <HandBack chatId={chat.id} isAllowed={!chat.state.isWrongPerson}>
          {failure && <WhatComesNext chat={chat} story={{ shipment, failure }} now={now} />}
        </HandBack>
      </Card>
      <Card title="Change in the TMS">
        <div className="-my-2 divide-y divide-line">
          {!isReturning && (
            <Action title="Book a delivery" isOpen>
              <BookForm key={wanted} chatId={chat.id} choices={choices} chosen={wanted ?? ""}>
                <p className="text-sm text-muted">
                  The courier goes to {onFile.line1}, {onFile.city} {onFile.pincode}.
                </p>
                {draft.address && <p className="text-sm text-bad">The customer has given another address. Please save it first.</p>}
                {!draft.address && chat.state.addressWrong && <p className="text-sm text-bad">The customer says that this address is wrong.</p>}
              </BookForm>
            </Action>
          )}
          {!isReturning && (
            <Action title="Correct the address" isOpen={Boolean(draft.address)}>
              <AddressForm key={JSON.stringify(address)} chatId={chat.id} address={address} />
            </Action>
          )}
          {!isReturning && !isPrepaid && (
            <Action title="Switch to online payment">
              <PrepaidForm chatId={chat.id} />
            </Action>
          )}
          {!isReturning && (
            <Action title="Send it back to the seller">
              <ReturnForm chatId={chat.id} />
            </Action>
          )}
          <Action title="Stop all messages">
            <OptOutForm chatId={chat.id} />
          </Action>
        </div>
      </Card>
    </>
  );
}

/** Nobody likes a button that sends something unknown to a customer. */
async function WhatComesNext({ chat, story: { shipment, failure }, now }: { chat: Chat; story: { shipment: Story["shipment"]; failure: NonNullable<Story["failure"]> }; now: Date }) {
  const { reply } = await nextOfAgent(liveChat(), chat);
  const facts = await factsOf(db(), chat, shipment, failure);
  const { text, english } = translated(reply, { language: chat.language, facts, now });
  if (!text) return <p className="text-sm text-muted">The agent says nothing until you give the chat back. Then it waits for the customer.</p>;
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="text-muted">The agent says nothing until you give the chat back. Then it writes:</p>
      <p className="border-l-2 border-line pl-3 whitespace-pre-line">{english ?? text}</p>
    </div>
  );
}

function Action({ title, isOpen, children }: { title: string; isOpen?: boolean; children: ReactNode }) {
  return (
    <details open={isOpen} className="py-2.5">
      <summary className="cursor-pointer text-sm font-medium">{title}</summary>
      <div className="pt-3 pb-1">{children}</div>
    </details>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-card p-5">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

// --- The parcel -------------------------------------------------------------------------------------

function Parcel({ story: { shipment, failure, policy } }: { story: Story }) {
  const ownSettings = policyText(policy);
  return (
    <section aria-label="The parcel" className="flex flex-col gap-4 rounded-lg border border-line bg-card p-5 text-sm">
      <Fact label="In the TMS now">
        {parcelStatusText(shipment.status)}
        {shipment.nextAttemptDate && shipment.status === "REATTEMPT_SCHEDULED" && (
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
      <Fact label="Phone">
        <span className="tabular-nums">{maskPhone(shipment.customerPhone)}</span>
      </Fact>
      <Fact label="Address">
        {shipment.addressLine1}
        {shipment.landmark && <>, near {shipment.landmark}</>}
        <br />
        {shipment.city} {shipment.pincode}
      </Fact>
      <Fact label="Order">
        {shipment.brand}: {shipment.items.map((item) => item.name).join(", ")}
        {ownSettings && (
          <Link href={`/brands?brand=${encodeURIComponent(shipment.brand)}`} className="block text-muted underline underline-offset-4 hover:text-ink">
            {ownSettings}
          </Link>
        )}
      </Fact>
      <Fact label="Payment">
        ₹{shipment.codAmount.toLocaleString("en-IN")} {shipment.paymentMode.startsWith("PREPAID") ? "online, payment link sent" : "cash on delivery"}
      </Fact>
      {shipment.optedOut && (
        <Fact label="Messages">
          <Tag tone="bad">Said STOP: never write again</Tag>
        </Fact>
      )}
    </section>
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
