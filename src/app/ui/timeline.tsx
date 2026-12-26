import { istDate, istTime, shortDay } from "@/lib/ist";
import { callText, SENDERS } from "@/ops/labels";
import { isByAPerson, type StoryEntry } from "@/ops/story";
import { Understood, WhatTheAiSaw } from "./conversation";
import { DOTS, toneOf } from "./tone";

/** Everything that happened to the parcel, down to the single calls to the TMS. */
export function Timeline({ entries }: { entries: StoryEntry[] }) {
  const days = Map.groupBy(entries, (entry) => istDate(entry.at));
  return (
    <div className="flex flex-col gap-8 p-5">
      {[...days].map(([day, ofDay]) => (
        <section key={day}>
          <h3 className="mb-3 text-sm font-medium text-muted">{shortDay(day)}</h3>
          <ol className="flex flex-col">
            {ofDay.map((entry) => (
              <li key={entry.id} className="grid grid-cols-[4.5rem_1rem_1fr] gap-x-2">
                <time dateTime={entry.at.toISOString()} className="pt-0.5 font-mono text-xs leading-5 text-muted">
                  {istTime(entry.at)}
                </time>
                <span aria-hidden className="relative flex justify-center">
                  <span className="absolute inset-y-0 w-px bg-line" />
                  <span className={`relative mt-2 size-2 rounded-full ring-4 ring-card ${DOTS[toneOf(entry)]}`} />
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

function Entry({ entry }: { entry: StoryEntry }) {
  switch (entry.type) {
    case "event":
      return (
        <p className="text-sm leading-6">
          {entry.summary}
          {isByAPerson(entry) && <span className="text-muted"> ({entry.actor})</span>}
        </p>
      );
    case "call": {
      const { method, route } = entry.call;
      return (
        <p className="font-mono text-xs leading-6 text-muted">
          {method} {route.replace("/v1", "")} <span className="text-ink">→ {callText(entry.call).text}</span>
        </p>
      );
    }
    case "message":
      return (
        <div className="flex max-w-xl flex-col gap-1 wrap-anywhere">
          <p className="text-xs leading-6 text-muted">{entry.trace.by ?? SENDERS[entry.sender]}</p>
          <p className="text-[15px] leading-relaxed whitespace-pre-line">{entry.text}</p>
          {entry.trace.english && (
            <p lang="en" className="hidden text-sm leading-6 whitespace-pre-line text-muted group-has-[[name=english]:checked]/chat:block">
              {entry.trace.english}
            </p>
          )}
          <Understood message={entry} />
          {entry.ai && <WhatTheAiSaw call={entry.ai} />}
        </div>
      );
  }
}
