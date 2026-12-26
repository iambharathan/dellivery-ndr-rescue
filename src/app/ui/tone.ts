import { callText, type Tone } from "@/ops/labels";
import { isByAPerson, type StoryEntry } from "@/ops/story";

export const DOTS: Record<Tone, string> = { good: "bg-good", wait: "bg-amber-500", bad: "bg-bad", desk: "bg-desk", calm: "bg-neutral-400" };

/** The colour of a dot on the timeline: green is confirmed, amber uncertain, red needs a person, blue is a person. */
export function toneOf(entry: StoryEntry): Tone {
  switch (entry.type) {
    case "message":
      return entry.sender === "ops" ? "desk" : "calm";
    case "call": {
      const { tone } = callText(entry.call);
      return tone === "good" ? "calm" : tone;
    }
    case "event":
      if (/\.(confirmed|resolved)$/.test(entry.kind)) return "good";
      if (/\.(unconfirmed|saved)$/.test(entry.kind)) return "wait";
      if (/\.(rejected|needs_human)$/.test(entry.kind)) return "bad";
      return isByAPerson(entry) ? "desk" : "calm";
  }
}
