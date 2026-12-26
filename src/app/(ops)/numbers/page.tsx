import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { z } from "zod";
import { Live } from "@/app/ui/live";
import { pulse } from "@/chat/pulse";
import { db } from "@/db/client";
import { CHANNELS } from "@/ops/chats";
import { CHANNEL_NAMES, duration, LANGUAGE_NAMES, reasonText } from "@/ops/labels";
import { countNumbers, percent, type Dimension, type Numbers } from "@/ops/numbers";
import { requireUser } from "@/ops/session";
import { KeyNumbers } from "../key-numbers";

export const metadata: Metadata = { title: "Numbers" };

const PERIODS = [
  { days: 1, name: "Last 24 hours" },
  { days: 7, name: "Last 7 days" },
  { days: null, name: "All time" },
] as const;

const filters = z.object({
  days: z.coerce.number().pipe(z.union([z.literal(1), z.literal(7)])).nullable().catch(null),
  channel: z.enum(CHANNELS).nullable().catch(null),
});
type Filters = z.infer<typeof filters>;

export default async function NumbersPage({ searchParams }: PageProps<"/numbers">) {
  await requireUser();
  const { days = null, channel = null } = await searchParams;
  const wanted = filters.parse({ days, channel });
  const seen = await pulse(db());
  const { total, by } = await countNumbers(db(), wanted);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">Numbers</h1>
          <Live seen={seen} />
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <Choices name="Period">
            {PERIODS.map((period) => (
              <Choice key={period.name} address={addressOf({ ...wanted, days: period.days })} isChosen={wanted.days === period.days}>
                {period.name}
              </Choice>
            ))}
          </Choices>
          <Choices name="Source">
            {[null, ...CHANNELS].map((one) => (
              <Choice key={one} address={addressOf({ ...wanted, channel: one })} isChosen={wanted.channel === one}>
                {one ? CHANNEL_NAMES[one] : "All"}
              </Choice>
            ))}
          </Choices>
        </div>
      </div>

      <KeyNumbers numbers={total}>Median. The goal is under 2 hours</KeyNumbers>

      {total.contacted === 0 ? (
        <p className="rounded-lg border border-line bg-card p-8 text-center text-muted">Nobody was contacted in this period.</p>
      ) : (
        <>
          <Section title="From the failed delivery to the next one">
            <Funnel numbers={total} />
          </Section>
          <div className="grid gap-8 lg:grid-cols-2">
            <Section title="By reason">
              <Breakdown rows={by.reason} of="reason" />
            </Section>
            <Section title="By language">
              <Breakdown rows={by.language} of="language" />
            </Section>
          </div>
          <Section title="By brand">
            <Breakdown rows={by.brand} of="brand" />
          </Section>
        </>
      )}

      <Section title="How we count">
        <Definitions numbers={total} />
      </Section>
    </div>
  );
}

function addressOf({ days, channel }: Filters): string {
  const query = new URLSearchParams({ ...(days && { days: `${days}` }), ...(channel && { channel }) });
  return `/numbers${query.size > 0 ? `?${query}` : ""}`;
}

function Choices({ name, children }: { name: string; children: ReactNode }) {
  return (
    <nav aria-label={name} className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {children}
    </nav>
  );
}

function Choice({ address, isChosen, children }: { address: string; isChosen: boolean; children: string }) {
  return (
    <Link href={address} aria-current={isChosen ? "true" : undefined} className={isChosen ? "font-medium underline underline-offset-4" : "text-muted hover:text-ink"}>
      {children}
    </Link>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Each step as a part of everybody we contacted. */
function Funnel({ numbers }: { numbers: Numbers }) {
  const { contacted, replied, resolved, rescued } = numbers;
  const steps = [
    { name: "Contacted", n: contacted, what: "We wrote to the customer" },
    { name: "Replied", n: replied, what: "They wrote back" },
    { name: "Resolved", n: resolved, what: "The TMS confirmed a new slot or a return" },
    { name: "Rescued", n: rescued, what: "The parcel goes out again" },
  ];
  return (
    <div className="rounded-lg border border-line bg-card px-5 py-3">
      <table className="w-full text-sm">
        <tbody>
          {steps.map(({ name, n, what }) => (
            <tr key={name} className="align-middle">
              <th scope="row" className="w-px py-2 pr-6 text-left font-medium whitespace-nowrap">
                {name}
                <div className="text-xs leading-5 font-normal text-muted max-md:hidden">{what}</div>
              </th>
              <td className="py-2" title={`${name}: ${n} of ${contacted}`}>
                <Bar part={n} whole={contacted} className="h-4" />
              </td>
              <td className="w-px py-2 pl-6 text-right font-medium whitespace-nowrap tabular-nums">{n.toLocaleString("en-IN")}</td>
              <td className="w-px py-2 pl-4 text-right whitespace-nowrap text-muted tabular-nums">{percent(n, contacted)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const NAMES: Record<Dimension, (name: string) => string> = {
  reason: reasonText,
  language: (name) => LANGUAGE_NAMES[name as keyof typeof LANGUAGE_NAMES] ?? name,
  brand: (name) => name,
};

/** Four columns have to fit into half a laptop screen. */
const CELL = "px-3 first:pl-4 last:pr-4";

/** One bar per row, always out of 100%, so that the rows can be compared. */
function Breakdown({ rows, of }: { rows: ({ name: string } & Numbers)[]; of: Dimension }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th className={`${CELL} py-2.5 font-medium`}>{{ reason: "Why it failed", language: "Language", brand: "Brand" }[of]}</th>
            <th className={`${CELL} py-2.5 text-right font-medium`}>Contacted</th>
            <th className={`${CELL} py-2.5 text-right font-medium`}>Resolved</th>
            <th className={`${CELL} py-2.5 font-medium max-sm:text-right sm:w-full`}>Rescued</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(({ name, contacted, resolved, rescued }) => (
            <tr key={name}>
              <th scope="row" className={`${CELL} py-2 font-normal sm:whitespace-nowrap`}>
                {NAMES[of](name)}
              </th>
              <td className={`${CELL} py-2 text-right tabular-nums`}>{contacted}</td>
              <td className={`${CELL} py-2 text-right tabular-nums`}>{resolved}</td>
              <td className={`${CELL} py-2`} title={`${NAMES[of](name)}: ${rescued} of ${contacted} rescued`}>
                <div className="flex items-center justify-end gap-3">
                  <Bar part={rescued} whole={contacted} className="h-2 max-sm:hidden" />
                  <span className="w-10 shrink-0 text-right tabular-nums">{percent(rescued, contacted)}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The figure stands beside it, so the bar itself says nothing to a screen reader. */
function Bar({ part, whole, className }: { part: number; whole: number; className: string }) {
  return (
    <div aria-hidden className={`min-w-10 flex-1 rounded-r bg-brand-soft ${className}`}>
      <div className="h-full rounded-r bg-brand" style={{ width: `${whole === 0 ? 0 : (100 * part) / whole}%` }} />
    </div>
  );
}

function Definitions({ numbers }: { numbers: Numbers }) {
  const { to_contact, in_time, timed, resolved, by_agent } = numbers;
  const rows: [string, string, string?][] = [
    ["Contacted", "Failed deliveries whose customer got a message from us. One failure counts once, however often its chat was started."],
    ["Resolved", "The TMS has confirmed the result of the chat: a new delivery slot or a return. What the customer only promised does not count."],
    ["Rescued", "The TMS has confirmed a new delivery slot, as a share of everybody contacted. If the customer changes their mind and sends the parcel back, it is not rescued."],
    ["Time to resolve", "Median time from the failed attempt to the confirmation by the TMS. The goal is under 2 hours."],
    [
      "First contact",
      "Median time from the failed attempt to our first message. The goal is 30 minutes. Test runs over the API do not count.",
      timed === 0 || to_contact === null ? "nothing to measure yet" : `${duration(to_contact * 1000)}, and ${percent(in_time, timed)} within 30 minutes`,
    ],
    ["By the agent alone", "Resolved, and nobody from the team was in the chat.", `${percent(by_agent, resolved)} of the resolved ones`],
    ["When the clock starts", "With the failed attempt. If that was before the agent was connected to the TMS, then with the connection. In test runs over the API with our first message, because testers pick old failures."],
  ];
  return (
    <dl className="grid gap-x-8 gap-y-4 rounded-lg border border-line bg-card px-5 py-4 text-sm leading-6 md:grid-cols-2">
      {rows.map(([name, meaning, now]) => (
        <div key={name}>
          <dt className="font-medium">{name}</dt>
          <dd className="text-muted">{meaning}</dd>
          {now && <dd>Now: {now}</dd>}
        </div>
      ))}
    </dl>
  );
}
