"use client";

import { startTransition, useActionState, type ReactNode, type SubmitEvent } from "react";
import { startTry } from "./actions";
import { REASONS } from "./reasons";

const LANGUAGES = [
  { code: "en", text: "English" },
  { code: "hinglish", text: "Hinglish" },
  { code: "hi", text: "हिन्दी" },
  { code: "ta", text: "தமிழ்" },
];

/** Every visitor can be a customer: no login, and nothing to type. */
export function TryForm() {
  const [problem, start, isStarting] = useActionState(startTry, null);
  // React empties a form after its action. Whoever tries again should not have to choose again.
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => start(form));
  };
  return (
    <form action={start} onSubmit={submit} className="flex flex-col gap-6 rounded-xl border border-line bg-card p-6 shadow-sm">
      <div className="flex flex-col gap-1.5">
        <h2 className="text-xl font-semibold tracking-tight">Be the customer</h2>
        <p className="text-sm leading-relaxed text-muted">
          Your delivery has just failed. Answer the agent on a phone, and watch what it does in the TMS beside it.
        </p>
      </div>
      <Choice title="What went wrong?">
        <div className="flex flex-col gap-2.5">
          {REASONS.map(({ code, text }, i) => (
            <label key={code} className="flex w-fit cursor-pointer items-center gap-2.5 text-[15px]">
              <input type="radio" name="reason" value={code} defaultChecked={i === 0} className="size-4 accent-ink" />
              {text}
            </label>
          ))}
        </div>
      </Choice>
      <Choice title="Your language">
        <div className="grid grid-cols-2 gap-2">
          {LANGUAGES.map(({ code, text }, i) => (
            <label
              key={code}
              className="cursor-pointer rounded-md border border-line px-3 py-2 text-center text-[15px] hover:border-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <input type="radio" name="language" value={code} defaultChecked={i === 0} className="sr-only" />
              <span lang={code === "hinglish" ? "hi-Latn" : code}>{text}</span>
            </label>
          ))}
        </div>
      </Choice>
      <div className="flex flex-col gap-3">
        <button disabled={isStarting} className="cursor-pointer rounded-md bg-ink px-4 py-2.5 font-medium text-white hover:bg-black disabled:cursor-default disabled:opacity-60">
          {isStarting ? "Making a failed delivery…" : "Start the chat"}
        </button>
        {problem && !isStarting && (
          <p role="alert" className="text-sm text-bad">
            {problem}
          </p>
        )}
        <p className="text-xs leading-relaxed text-muted">The parcel is made in the TMS sandbox, and the customer is made up.</p>
      </div>
    </form>
  );
}

function Choice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-2.5 text-sm font-medium">{title}</legend>
      {children}
    </fieldset>
  );
}
