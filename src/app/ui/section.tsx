import type { ReactNode } from "react";

/** A part of a page, with its title. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export interface Term {
  name: string;
  meaning: ReactNode;
  /** Where it stands today. */
  now?: string | undefined;
}

/** What the words on a page mean. */
export function Terms({ terms }: { terms: Term[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 rounded-lg border border-line bg-card px-5 py-4 text-sm leading-6 md:grid-cols-2">
      {terms.map(({ name, meaning, now }) => (
        <div key={name}>
          <dt className="font-medium">{name}</dt>
          <dd className="text-muted">{meaning}</dd>
          {now && <dd>Now: {now}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** The figure stands beside it, so the bar itself says nothing to a screen reader. */
export function Bar({ part, whole, className }: { part: number; whole: number; className: string }) {
  return (
    <div aria-hidden className={`min-w-10 flex-1 rounded-r bg-brand-soft ${className}`}>
      <div className="h-full rounded-r bg-brand" style={{ width: `${whole === 0 ? 0 : Math.min(100, (100 * part) / whole)}%` }} />
    </div>
  );
}
