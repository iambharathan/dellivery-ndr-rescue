"use client";

import { unstable_rethrow } from "next/navigation";
import { startTransition, useActionState, type SubmitEvent } from "react";
import type { DeskResult } from "@/chat/desk";

/** Runs a server action for a form, one at a time, and keeps what it said. */
export function useSubmit(action: (form: FormData) => Promise<DeskResult>) {
  const [result, run, isPending] = useActionState(async (_: DeskResult | null, form: FormData): Promise<DeskResult> => {
    try {
      return await action(form);
    } catch (error) {
      unstable_rethrow(error);
      return { ok: false, problem: "We could not reach the server. Please look again before you try once more." };
    }
  }, null);
  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    // React itself would empty the form after every try, also after one that did not work.
    event.preventDefault();
    const form = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => run(form));
  };
  return { result, isPending, form: { action: run, onSubmit } };
}

export function Outcome({ result }: { result: DeskResult | null }) {
  const text = result?.ok ? result.note : result?.problem;
  return (
    <p role="status" className={`text-sm empty:hidden ${result?.ok ? "text-good" : "text-bad"}`}>
      {text}
    </p>
  );
}
