"use client";

import { useRouter } from "next/navigation";
import type { SubmitEvent } from "react";

export interface Choice {
  name: string;
  /** What it says when nothing is chosen. */
  all: string;
  value: string;
  options: { value: string; text: string }[];
}

/** Without JavaScript this is a plain form with a button. With it, every choice works at once. */
export function FilterForm({ view, search, choices }: { view: string; search: string; choices: Choice[] }) {
  const router = useRouter();
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const given = [...new FormData(event.currentTarget)].filter(([, value]) => value !== "") as [string, string][];
    router.push(`/shipments?${new URLSearchParams(given)}`);
  };
  return (
    <form action="/shipments" onSubmit={submit} role="search" className="flex flex-wrap gap-2 text-sm">
      {view && <input type="hidden" name="view" value={view} />}
      <input
        name="search"
        defaultValue={search}
        placeholder="AWB, name or phone"
        aria-label="Search by AWB, name or end of phone number"
        className="max-w-64 min-w-40 flex-1 rounded-md border border-line bg-card px-3 py-1.5"
      />
      {choices.map(({ name, all, value, options }) => (
        <select
          key={name}
          name={name}
          defaultValue={value}
          aria-label={all}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className={`rounded-md border bg-card px-2 py-1.5 ${value ? "border-ink font-medium" : "border-line text-muted"}`}
        >
          <option value="">{all}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.text}
            </option>
          ))}
        </select>
      ))}
      <button className="rounded-md border border-line bg-card px-3 py-1.5 font-medium hover:border-ink">Search</button>
    </form>
  );
}
