import type { Metadata } from "next";
import { Reload } from "@/app/ui/reload";
import { Section, Terms, type Term } from "@/app/ui/section";
import { Tile, Tiles } from "@/app/ui/tile";
import { db } from "@/db/client";
import { checkHealth, countLastDay, type Health, type LastDay } from "@/ops/health";
import { duration } from "@/ops/labels";
import { percent } from "@/ops/numbers";
import { requireUser } from "@/ops/session";
import { parts } from "./parts";

export const metadata: Metadata = { title: "Health" };

export default async function HealthPage() {
  await requireUser();
  const [health, day] = await Promise.all([checkHealth(db(), parts()), countLastDay(db())]);
  return (
    <div className="flex flex-col gap-8">
      <Reload />
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Health</h1>
        <State {...health} />
      </div>
      <Section title="The last 24 hours">
        <KeyParts day={day} />
      </Section>
      <Section title="What the background job has done">
        <Work day={day} />
      </Section>
      <Section title="If something stops">
        <Terms terms={IF_IT_STOPS} />
      </Section>
    </div>
  );
}

/** The alarms stand in the red line above, as on every page. */
function State({ alarms, notes }: Health) {
  if (alarms.length + notes.length === 0) {
    return <p className="rounded-lg bg-good-soft px-4 py-3 text-sm font-medium text-good">Everything is running.</p>;
  }
  return notes.map((text) => (
    <p key={text} className="rounded-lg bg-wait-soft px-4 py-3 text-sm text-wait">
      {text}
    </p>
  ));
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

function KeyParts({ day }: { day: LastDay }) {
  const { last_run_ms_ago, runs, run_ms, calls, unanswered, over_limit, changes, found, waiting, asked, read, read_ms } = day;
  return (
    <Tiles>
      <Tile label="Background job" value={last_run_ms_ago === null ? "–" : `${duration(last_run_ms_ago)} ago`}>
        It has run {runs === 1 ? "once" : `${runs.toLocaleString("en-IN")} times`}, and should run every minute{run_ms !== null && `. It takes ${seconds(run_ms)}`}
      </Tile>
      <Tile label="Answered by the TMS" value={percent(calls - unanswered, calls)}>
        {calls.toLocaleString("en-IN")} calls, {unanswered} without an answer, {over_limit} above the limit
      </Tile>
      <Tile label="Lost replies that we found" value={`${found}`}>
        The TMS had made the change, but we did not hear it. {changes} changes in all{waiting > 0 && `, ${waiting} still open`}
      </Tile>
      <Tile label="Read by the AI" value={percent(read, asked)}>
        {asked === 0 ? "The rules have understood every message" : `${read} of ${asked} messages`}
        {read_ms !== null && `, in ${seconds(read_ms)}`}
      </Tile>
    </Tiles>
  );
}

function Work({ day }: { day: LastDay }) {
  const work = [
    { what: "Wrote to new customers", n: day.started },
    { what: "Reminded customers who did not answer", n: day.reminded },
    { what: "Gave silent customers to a person", n: day.handed_over },
    { what: "Finished changes that the TMS had not confirmed in the chat", n: day.settled },
    { what: "Told customers how such a change ended", n: day.reported },
    { what: "Ended other chats of customers who said STOP", n: day.silenced },
    { what: "Took back chats that a person had left", n: day.released },
    { what: "Ended calls that nobody had picked up", n: day.hung_up },
  ];
  return (
    <div className="rounded-lg border border-line bg-card">
      <table className="w-full text-left text-sm">
        <tbody className="divide-y divide-line">
          {work.map(({ what, n }) => (
            <tr key={what}>
              <th scope="row" className="px-5 py-2 font-normal">
                {what}
              </th>
              <td className="px-5 py-2 text-right tabular-nums">{n.toLocaleString("en-IN")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const IF_IT_STOPS: Term[] = [
  {
    name: "The background job",
    meaning:
      "Whoever writes to us still gets an answer. But nobody new is contacted, nobody is reminded, and changes that the TMS has not confirmed stay open. After five minutes a red line stands on every page.",
  },
  {
    name: "The TMS",
    meaning:
      "Every change is saved before it is sent, so none is lost. We try again for six hours, and then a person looks. The customer reads that it is not confirmed yet, and gets a message as soon as it is.",
  },
  {
    name: "The AI",
    meaning: "The agent reads with its rules alone. It asks again more often, but it still changes nothing without a clear yes.",
  },
  {
    name: "The database",
    meaning:
      "Then this page does not open either. That is why there is /api/health for an uptime service. It answers with the code 503 when the database is gone or the background job has stopped.",
  },
];
