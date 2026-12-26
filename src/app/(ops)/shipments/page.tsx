import type { Metadata } from "next";
import Link from "next/link";
import { Ago } from "@/app/ui/ago";
import { Live } from "@/app/ui/live";
import { Tag } from "@/app/ui/tag";
import { pulse } from "@/chat/pulse";
import { db } from "@/db/client";
import { shortDay } from "@/lib/ist";
import { CHANNELS, filterChoices, listAddress, listChats, PAGE_SIZE, readFilters, VIEWS, type Filters, type ListedChat } from "@/ops/chats";
import { CHANNEL_NAMES, LANGUAGE_NAMES, parcelStatusText, reasonText, SENDERS, standing, VIEW_NAMES } from "@/ops/labels";
import { countNumbers } from "@/ops/numbers";
import { requireUser } from "@/ops/session";
import { KeyNumbers } from "../key-numbers";
import { FilterForm, type Choice } from "./filter-form";

export const metadata: Metadata = { title: "Conversations" };

export default async function ConversationsPage({ searchParams }: PageProps<"/shipments">) {
  await requireUser();
  const filters = readFilters(await searchParams);
  // The pulse first. Whatever changes while we read the rest makes the browser ask again.
  const seen = await pulse(db());
  const [{ total: numbers }, { chats, counts, all, total }, choices] = await Promise.all([
    countNumbers(db()),
    listChats(db(), filters),
    filterChoices(db()),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-baseline gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Conversations</h1>
        <Live seen={seen} />
      </div>
      <KeyNumbers numbers={numbers}>
        Median.{" "}
        <Link href="/numbers" className="underline underline-offset-4 hover:text-ink">
          All numbers
        </Link>
      </KeyNumbers>

      <div className="flex flex-col gap-4">
        <nav aria-label="Kinds of conversations" className="flex gap-5 overflow-x-auto border-b border-line text-sm whitespace-nowrap">
          <Tab address={listAddress(filters, { view: null })} name="All" count={all} isOpen={filters.view === null} />
          {VIEWS.map((view) => (
            <Tab key={view} address={listAddress(filters, { view })} name={VIEW_NAMES[view]} count={counts[view]} isOpen={filters.view === view} />
          ))}
        </nav>
        <FilterForm key={listAddress(filters)} view={filters.view ?? ""} search={filters.search} choices={toChoices(filters, choices)} />
        {chats.length > 0 ? <List chats={chats} /> : <Nothing filters={filters} all={all} />}
        <Pages filters={filters} total={total} />
      </div>
    </div>
  );
}

function Tab({ address, name, count, isOpen }: { address: string; name: string; count: number; isOpen: boolean }) {
  return (
    <Link
      href={address}
      aria-current={isOpen ? "page" : undefined}
      className={`-mb-px border-b-2 pb-2.5 ${isOpen ? "border-ink font-medium" : "border-transparent text-muted hover:text-ink"}`}
    >
      {name} <span className="ml-0.5 font-normal text-muted tabular-nums">{count}</span>
    </Link>
  );
}

const toChoices = (filters: Filters, { reasons, brands }: { reasons: string[]; brands: string[] }): Choice[] => [
  { name: "reason", all: "Every reason", value: filters.reason, options: reasons.map((value) => ({ value, text: reasonText(value) })) },
  {
    name: "language",
    all: "Every language",
    value: filters.language ?? "",
    options: Object.entries(LANGUAGE_NAMES).map(([value, text]) => ({ value, text })),
  },
  { name: "brand", all: "Every brand", value: filters.brand, options: brands.map((value) => ({ value, text: value })) },
  { name: "channel", all: "Every source", value: filters.channel ?? "", options: CHANNELS.map((value) => ({ value, text: CHANNEL_NAMES[value] })) },
];

function List({ chats }: { chats: ListedChat[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <Title>Customer</Title>
            <Title>Status</Title>
            <Title>Last message</Title>
            <Title className="max-lg:hidden">Why it failed</Title>
            <Title className="max-md:hidden">In the TMS</Title>
            <Title className="text-right">Changed</Title>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {chats.map((chat) => (
            <Row key={chat.id} chat={chat} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Title({ className = "", children }: { className?: string; children: string }) {
  return <th className={`px-4 py-2.5 font-medium whitespace-nowrap ${className}`}>{children}</th>;
}

function Row({ chat }: { chat: ListedChat }) {
  const { text, tone } = standing(chat);
  return (
    <tr className="relative align-top hover:bg-paper">
      <td className="px-4 py-3">
        <Link href={`/shipments/${chat.shipmentId}`} className="font-medium after:absolute after:inset-0">
          {chat.customerName}
        </Link>
        <div className="mt-0.5 font-mono text-xs leading-5 text-muted">{chat.awb}</div>
        <div className="text-xs leading-5 text-muted">
          {chat.brand}, {LANGUAGE_NAMES[chat.language]}
        </div>
      </td>
      <td className="px-4 py-3">
        <Tag tone={tone}>{text}</Tag>
        {chat.view === "needs_person" && (
          <div className="mt-1 text-xs leading-5 whitespace-nowrap text-bad">
            for <Ago since={chat.waitingSince} />
          </div>
        )}
        {chat.channel !== "web" && <div className="mt-1 text-xs leading-5 whitespace-nowrap text-muted">{CHANNEL_NAMES[chat.channel]}</div>}
      </td>
      <td className="max-w-80 min-w-48 px-4 py-3">
        {chat.lastText && chat.lastSender && (
          <p className="line-clamp-2 leading-5">
            <span className="text-muted">{SENDERS[chat.lastSender]}:</span> {chat.lastText}
          </p>
        )}
      </td>
      <td className="px-4 py-3 max-lg:hidden">{reasonText(chat.reasonCode)}</td>
      <td className="px-4 py-3 max-md:hidden">
        {parcelStatusText(chat.parcelStatus)}
        {chat.nextAttemptDate && chat.parcelStatus === "REATTEMPT_SCHEDULED" && (
          <div className="mt-0.5 text-xs leading-5 text-muted">
            {shortDay(chat.nextAttemptDate)}, {chat.nextAttemptSlot}
          </div>
        )}
      </td>
      <td className="px-4 py-3 text-right whitespace-nowrap text-muted tabular-nums">
        <Ago since={chat.updatedAt} />
      </td>
    </tr>
  );
}

function Nothing({ filters, all }: { filters: Filters; all: number }) {
  const isFiltered = listAddress({ ...filters, view: null, page: 1 }) !== "/shipments";
  return (
    <p className="rounded-lg border border-line bg-card p-8 text-center text-muted">
      {all === 0 && isFiltered && (
        <>
          No conversation fits these filters.{" "}
          <Link href="/shipments" className="text-ink underline underline-offset-4">
            Show all of them
          </Link>
        </>
      )}
      {all === 0 && !isFiltered && "No conversations yet. They appear here as soon as a delivery has failed."}
      {all > 0 && (filters.view === "needs_person" ? "Nobody is waiting for a person right now." : "No conversation of this kind right now.")}
    </p>
  );
}

function Pages({ filters, total }: { filters: Filters; total: number }) {
  if (total <= PAGE_SIZE) return null;
  const { page } = filters;
  const first = (page - 1) * PAGE_SIZE + 1;
  return (
    <div className="flex items-center gap-4 text-sm text-muted">
      <span className="mr-auto tabular-nums">
        {first} to {Math.min(first + PAGE_SIZE - 1, total)} of {total}
      </span>
      {page > 1 && <PageLink address={listAddress(filters, { page: page - 1 })}>Previous</PageLink>}
      {page * PAGE_SIZE < total && <PageLink address={listAddress(filters, { page: page + 1 })}>Next</PageLink>}
    </div>
  );
}

function PageLink({ address, children }: { address: string; children: string }) {
  return (
    <Link href={address} className="rounded-md border border-line bg-card px-3 py-1.5 font-medium text-ink hover:border-ink">
      {children}
    </Link>
  );
}
