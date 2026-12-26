import { PAUSED, type AiCall } from "@/db/schema";
import { istDate, istTime, shortDay } from "@/lib/ist";
import { heard, SENDERS } from "@/ops/labels";
import type { StoryEntry } from "@/ops/story";
import { DOTS, toneOf } from "./tone";

/** The chat as the customer sees it, and next to it what the customer does not see: why the agent said what it said. */
export function Conversation({ entries }: { entries: StoryEntry[] }) {
  const days = Map.groupBy(entries, (entry) => istDate(entry.at));
  return (
    <div className="flex flex-col gap-5 p-5">
      {[...days].map(([day, ofDay]) => (
        <section key={day} className="flex flex-col gap-3">
          <h3 className="self-center text-xs text-muted">{shortDay(day)}</h3>
          {ofDay.map((entry) => {
            if (entry.type === "message") return <Bubble key={entry.id} message={entry} />;
            if (entry.type === "event") return <Note key={entry.id} event={entry} />;
            return null;
          })}
        </section>
      ))}
    </div>
  );
}

function Note({ event }: { event: Extract<StoryEntry, { type: "event" }> }) {
  return (
    <p className="flex items-baseline gap-2 self-center px-4 text-center text-xs leading-5 text-muted">
      <span aria-hidden className={`size-1.5 shrink-0 -translate-y-px rounded-full ${DOTS[toneOf(event)]}`} />
      <span>
        {event.kind.startsWith("desk.") && event.actor !== "agent" ? `${event.actor}: ` : ""}
        {event.summary}
        <time className="ml-2 tabular-nums">{istTime(event.at).slice(0, 5)}</time>
      </span>
    </p>
  );
}

type Message = Extract<StoryEntry, { type: "message" }>;

const BUBBLES: Record<Message["sender"], string> = {
  customer: "bg-paper border border-line",
  agent: "bg-brand-soft",
  ops: "bg-desk-soft",
};

function Bubble({ message }: { message: Message }) {
  const { sender, text, trace, ai, at } = message;
  return (
    <div className={`flex max-w-[85%] flex-col gap-1 ${sender === "customer" ? "items-start self-start" : "items-end self-end"}`}>
      <div className={`rounded-xl px-3.5 py-2 text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line ${BUBBLES[sender]}`}>
        {text}
        {trace.english && (
          <p lang="en" className="mt-2 hidden border-t border-ink/10 pt-2 text-sm text-muted group-has-[[name=english]:checked]/chat:block">
            {trace.english}
          </p>
        )}
      </div>
      <p className="px-1 text-xs text-muted">
        {trace.by ?? SENDERS[sender]}, <time className="tabular-nums">{istTime(at).slice(0, 5)}</time>
      </p>
      <Understood message={message} />
      {ai && <WhatTheAiSaw call={ai} />}
    </div>
  );
}

/** What the agent understood, in English, and the rule it followed. */
export function Understood({ message: { trace } }: { message: Message }) {
  if (!trace.reading) return null;
  return (
    <p className="px-1 text-xs leading-5 text-muted">
      {trace.readBy === "ai" ? "Understood with AI" : "Understood"}:{" "}
      <span className="text-ink">{heard(trace.reading).join(", ") || "nothing"}</span>. Rule: {trace.rule}.
    </p>
  );
}

/** Legal asked for this one: proof that no phone number, name or address has left our server. */
export function WhatTheAiSaw({ call }: { call: AiCall }) {
  if (call.outcome === PAUSED) {
    return <p className="px-1 text-xs leading-5 text-muted">The AI had just failed, so it was not asked. The rules decided alone.</p>;
  }
  return (
    <details className="px-1 text-xs leading-5 text-muted">
      <summary className="w-fit cursor-pointer underline underline-offset-4 hover:text-ink">What the AI saw</summary>
      <div className="mt-1.5 max-w-xl rounded-md border border-line bg-card p-3">
        <p className="whitespace-pre-line text-ink">{call.prompt}</p>
        <p className="mt-2">
          [W1], [N1] and so on are hidden words and numbers. {call.model}, {(call.latencyMs / 1000).toFixed(1)} s
          {call.costUsd !== null && `, $${call.costUsd.toFixed(6)}`}
          {call.outcome !== "answered" && `. No usable answer (${call.outcome}), so the rules decided alone`}.
        </p>
      </div>
    </details>
  );
}
