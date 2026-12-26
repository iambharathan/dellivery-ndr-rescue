import type { ReactNode } from "react";
import type { Tone } from "@/ops/labels";

const COLOURS: Record<Tone, string> = {
  good: "bg-good-soft text-good",
  wait: "bg-wait-soft text-wait",
  bad: "bg-bad-soft text-bad",
  desk: "bg-desk-soft text-desk",
  calm: "bg-calm-soft text-calm",
};

/** A short status in its colour. The words always say the same as the colour. */
export function Tag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-block rounded px-1.5 py-0.5 text-xs font-medium whitespace-nowrap ${COLOURS[tone]}`}>
      {children}
    </span>
  );
}
