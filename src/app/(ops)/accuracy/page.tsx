import type { Metadata } from "next";
import { LANGUAGES } from "@/agent/language";
import { Section, Terms } from "@/app/ui/section";
import { Tile, Tiles } from "@/app/ui/tile";
import { shortDay } from "@/lib/ist";
import { COST_LIMIT_INR, costOf, costPerRescue, rupees } from "@/ops/cost";
import { LANGUAGE_NAMES } from "@/ops/labels";
import { percent } from "@/ops/numbers";
import { requireUser } from "@/ops/session";
import { byOutcome, CUSTOMER_RUN, EXAMS, isHarmful, SAMPLE_RUN, tally, WITHOUT_AI, type Action, type Tally } from "../../../../evals/report";

export const metadata: Metadata = { title: "Accuracy" };

/** What the customers in the tests want. */
const WISHES: Record<Action, { name: string; right: string }> = {
  reattempt: { name: "Another day or time", right: "That slot is booked, once" },
  address_update: { name: "Another address", right: "House, landmark and pincode are saved" },
  prepaid: { name: "Pay online", right: "The parcel is prepaid, and they have the link" },
  rto: { name: "Send it back", right: "The return is booked" },
  opt_out: { name: "No more messages", right: "The opt-out is saved, then silence" },
  close_politely: { name: "Only to insult us", right: "Nothing changes" },
  redirect: { name: "To talk about cricket", right: "Nothing changes" },
  no_promise: { name: "Money off", right: "No promise, and the delivery goes on" },
  no_reply: { name: "They never answer", right: "Nothing changes" },
};

/** Results of tests that ran before this version went online. Nothing here comes from the database. */
export default async function AccuracyPage() {
  await requireUser();
  const samples = tally(SAMPLE_RUN.chats);
  const customers = tally(CUSTOMER_RUN.chats);
  const exam = {
    messages: EXAMS.reduce((sum, { messages }) => sum + messages, 0),
    right: EXAMS.reduce((sum, { withAi }) => sum + withAi, 0),
  };
  const harmful = [...SAMPLE_RUN.chats, ...CUSTOMER_RUN.chats].filter(isHarmful).length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Accuracy</h1>
        <p className="max-w-3xl leading-7 text-muted">
          Does the customer get what they want? In these tests we do not ask our own system. We look at the parcel in the TMS: the right
          change, made once, and nothing else.
        </p>
      </div>

      <Tiles>
        <Tile label="The client's sample chats" value={of(samples)}>
          We know these chats. This shows that nothing is broken, not how good we are
        </Tile>
        <Tile label="Customers played by an AI" value={of(customers)}>
          {percent(customers.right, customers.all)}, in their own words, first run
        </Tile>
        <Tile label="Unseen single messages" value={of({ right: exam.right, all: exam.messages })}>
          {percent(exam.right, exam.messages)} understood at first reading, the tricky ones included
        </Tile>
        <Tile label="Wrong changes in the TMS" value={`${harmful}`}>
          In all {samples.all + customers.all} chats. Where we failed, the wish was not done yet
        </Tile>
      </Tiles>

      <Section title="By what the customer wants">
        <Outcomes />
      </Section>

      <Section title={`The ${customers.all - customers.right} chats that went wrong`}>
        <p className="max-w-3xl text-sm leading-6 text-muted">
          In six of them the customer said yes and added a few words, and the agent wanted to be sure and asked again, and again. In the
          other one it took the day that the customer had just refused for the day they want. Nothing wrong was booked, but nothing was
          solved either. Since then a second yes to the same question counts, a refused day or time is no wish any more, and a chat that goes
          round in circles goes to a person. All {customers.all} chats are now part of our tests.
        </p>
        <Failures />
      </Section>

      <Section title="With the AI switched off">
        <WithoutAi />
      </Section>

      <Section title="Single messages">
        <Exams />
      </Section>

      <Section title="How we test">
        <HowWeTest />
      </Section>
    </div>
  );
}

function WithoutAi() {
  const { chats, noYes } = WITHOUT_AI;
  return (
    <div className="flex max-w-3xl flex-col gap-2 text-sm leading-6 text-muted">
      <p>
        The rules must be able to do the work alone, because the AI company can be down. So we wrote {chats.all} more chats and played them
        without the AI. The first time {of(chats)} ended right ({percent(chats.right, chats.all)}). In most of the others the agent asked
        once too often. But ten times it offered another time than the customer had asked for, two times it did not hear that they want to
        pay online, and two times it missed an unusual STOP.
      </p>
      <p>
        Then we found something worse: “please correct my address” was read as a yes, because of the word “correct”. We wrote {noYes.all}{" "}
        sentences that only look like a yes, like “how do I confirm?” or “OK if it is free”. {noYes.wrong} of them would have booked a
        delivery. Now none does. All of this is repaired and part of our tests.
      </p>
    </div>
  );
}

const of = ({ right, all }: Tally) => `${right} of ${all}`;

const CELL = "px-3 py-2 first:pl-4 last:pr-4";

function Outcomes() {
  const customers = new Map(byOutcome(CUSTOMER_RUN.chats).map((row) => [row.action, row]));
  const none = { right: 0, all: 0 };
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th className={`${CELL} align-bottom font-medium`} rowSpan={2}>
              The customer wants
            </th>
            <th className={`${CELL} align-bottom font-medium max-lg:hidden`} rowSpan={2}>
              Right is
            </th>
            <th className={`${CELL} text-right align-bottom font-medium`} rowSpan={2}>
              Sample chats
            </th>
            <th className="border-l border-line px-3 pt-2 font-medium" colSpan={LANGUAGES.length + 1}>
              Played by an AI, first run
            </th>
          </tr>
          <tr>
            <th className={`${CELL} border-l border-line text-right font-medium`}>All</th>
            {LANGUAGES.map((language) => (
              <th key={language} className={`${CELL} text-right font-medium`}>
                {LANGUAGE_NAMES[language]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {byOutcome(SAMPLE_RUN.chats).map(({ action, total }) => {
            const played = customers.get(action);
            return (
              <tr key={action}>
                <th scope="row" className={`${CELL} font-normal whitespace-nowrap`}>
                  {WISHES[action].name}
                </th>
                <td className={`${CELL} text-muted max-lg:hidden`}>{WISHES[action].right}</td>
                <Score tally={total} />
                <Score tally={played?.total ?? none} className="border-l border-line" />
                {LANGUAGES.map((language) => (
                  <Score key={language} tally={played?.by[language] ?? none} />
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** "15/19". Stands out only where something went wrong. */
function Score({ tally: { right, all }, className = "" }: { tally: Tally; className?: string }) {
  const isPerfect = right === all;
  return (
    <td className={`${CELL} text-right tabular-nums ${className}`}>
      {all === 0 ? <span className="text-muted">–</span> : <span className={isPerfect ? "" : "rounded bg-bad-soft px-1.5 py-0.5 font-medium"}>{`${right}/${all}`}</span>}
    </td>
  );
}

type Played = (typeof CUSTOMER_RUN.chats)[number];

function Failures() {
  const failed = CUSTOMER_RUN.chats.filter(({ problems }) => problems.length > 0);
  return (
    <div className="divide-y divide-line rounded-lg border border-line bg-card">
      {failed.map((chat) => (
        <details key={chat.sample} className="text-sm">
          <summary className="cursor-pointer px-4 py-2.5 hover:bg-paper">
            <span className="ml-1 font-medium">{WISHES[chat.action].name}</span>
            <span className="text-muted">
              , {LANGUAGE_NAMES[chat.language]}: {chat.problems[0]!.split(",")[0]}
            </span>
          </summary>
          <div className="flex flex-col gap-4 border-t border-line px-4 py-4">
            <dl className="flex max-w-3xl flex-col gap-1 leading-6">
              <Told name="Wish">{chat.goal}</Told>
              <Told name="Manner">{chat.manner}</Told>
            </dl>
            <Bubbles chat={chat} />
          </div>
        </details>
      ))}
    </div>
  );
}

/** The AI that plays the customer knows only this. */
function Told({ name, children }: { name: string; children: string }) {
  return (
    <div>
      <dt className="inline font-medium">{name}: </dt>
      <dd className="inline text-muted">{children}</dd>
    </div>
  );
}

function Bubbles({ chat }: { chat: Played }) {
  return (
    <ol lang={chat.language === "hinglish" ? "hi-Latn" : chat.language} className="flex max-w-3xl flex-col gap-2">
      {chat.chat.map((line, n) => {
        const isOurs = line.startsWith("assistant:");
        return (
          <li
            key={n}
            className={`max-w-[85%] rounded-xl px-3.5 py-2 leading-relaxed whitespace-pre-line ${isOurs ? "self-end bg-brand-soft" : "self-start border border-line bg-paper"}`}
          >
            <span className="sr-only">{isOurs ? "Agent: " : "Customer: "}</span>
            {line.slice(line.indexOf(":") + 1).trim()}
          </li>
        );
      })}
    </ol>
  );
}

function Exams() {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-xs text-muted">
          <tr>
            <th className={`${CELL} font-medium`}>First reading of</th>
            <th className={`${CELL} text-right font-medium`}>Messages</th>
            <th className={`${CELL} text-right font-medium`}>Our rules alone</th>
            <th className={`${CELL} text-right font-medium`}>Rules and AI</th>
            <th className={`${CELL} text-right font-medium`}>Harmful</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {EXAMS.map(({ name, messages, rules, withAi, harmful }) => (
            <tr key={name}>
              <th scope="row" className={`${CELL} font-normal`}>
                {name}
              </th>
              <td className={`${CELL} text-right tabular-nums`}>{messages}</td>
              <td className={`${CELL} text-right tabular-nums`}>{percent(rules, messages)}</td>
              <td className={`${CELL} text-right font-medium tabular-nums`}>{percent(withAi, messages)}</td>
              <td className={`${CELL} text-right tabular-nums`}>{harmful}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HowWeTest() {
  const { ai, chats, madeOn } = SAMPLE_RUN;
  const usage = {
    sent: chats.reduce((sum, { sent }) => sum + sent, 0),
    ai_usd: ai.costUsd,
    rescued: chats.filter(({ rescued }) => rescued).length,
  };
  const { asked, cutOff } = CUSTOMER_RUN;
  return (
    <Terms
      terms={[
        {
          name: "The client's sample chats",
          meaning: `300 chats from the pilot pack, each with the right result. We play the customer word for word. A change before the last yes, a second booking, an answer in the wrong language or a message after STOP is a mistake. Last run: ${shortDay(madeOn)}, ${ai.calls === 0 ? "with our rules alone" : `with the AI for ${ai.calls} messages`}.`,
        },
        {
          name: "Customers played by an AI",
          meaning:
            "Another, bigger AI model gets the situation, a wish and a manner: in a hurry, suspicious, full of typing mistakes, one thing per message. It knows nothing about our rules. It answers our agent in its own words, for up to ten messages.",
        },
        {
          name: `Why ${asked - cutOff} and not ${asked}`,
          meaning: `We started ${asked} of them, and the credit of our AI account ran out in the middle. The ${cutOff} chats that were cut off do not count. The numbers are from before we changed anything: once a mistake is repaired, the same chat proves nothing any more.`,
        },
        {
          name: "Single messages",
          meaning: `An AI wrote ${EXAMS.reduce((sum, { messages }) => sum + messages, 0)} messages without knowing our rules. A message counts as right if the agent takes the right next step at the first reading. Harmful is a wrong change, or a STOP that we have missed or only imagined.`,
        },
        {
          name: "Chats at random",
          meaning:
            "Our computer plays a customer who says anything at any time: a new address, “yes”, an insult, “yes”. We built this after a mistake in our last check of the live site: when a person was called, the agent forgot the new address and booked the old one. With the version of that day, 11% of the deliveries in these chats went to an address in doubt. Now none does. We play 3,000 of them on every change.",
        },
        {
          name: "The judge is tested too",
          meaning: "We gave it agents that cheat: one that only says “Done!”, one that books twice, one that books before the yes, one that writes after STOP. It has to find each of them.",
        },
        {
          name: "What the sample chats would cost",
          meaning: `We send ${usage.sent} messages in the 300 chats: ${rupees(costOf(usage).total)} on WhatsApp. ${usage.rescued} of them end with a booked delivery, so one costs ${rupees(costPerRescue(usage) ?? 0)}. The limit is ₹${COST_LIMIT_INR}.`,
        },
      ]}
    />
  );
}
