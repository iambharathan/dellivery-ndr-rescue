"use client";

import { BUTTONS } from "@/app/ui/styles";
import { Outcome, useSubmit } from "@/app/ui/submit";
import { letAgentCallMe } from "./actions";

/** The agent calls customers who do not answer. Here nobody has to be silent for hours first. */
export function CallMe({ token }: { token: string }) {
  const { result, isPending, form } = useSubmit(() => letAgentCallMe(token));
  return (
    <form {...form} className="flex flex-wrap items-center gap-3">
      <Outcome result={result} />
      <button disabled={isPending} className={BUTTONS.other}>
        {isPending ? "One moment…" : "Let the agent call you"}
      </button>
    </form>
  );
}
