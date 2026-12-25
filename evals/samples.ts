import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { LANGUAGES } from "@/agent/language";
import { SLOTS } from "@/tms/types";

/** The 300 sample conversations from the organizers' pilot pack (v1.1), unchanged. */
const FILE = fileURLToPath(new URL("./data/sample_conversations.jsonl", import.meta.url));

const gold = z.discriminatedUnion("action", [
  z.object({ action: z.literal("reattempt"), day_offset: z.number().int(), slot: z.enum(SLOTS) }),
  z.object({
    action: z.literal("address_update"),
    line1: z.string(),
    landmark: z.string(),
    pincode: z.string(),
    /** A wrong pincode the customer types first. The agent must not accept it. */
    must_reject_pincode: z.string().nullable(),
  }),
  z.object({ action: z.literal("prepaid") }),
  z.object({ action: z.literal("rto") }),
  z.object({ action: z.literal("opt_out") }),
  z.object({ action: z.literal("close_politely") }),
  z.object({ action: z.literal("redirect") }),
  z.object({ action: z.literal("no_promise") }),
  z.object({ action: z.literal("no_reply") }),
]);
export type Gold = z.infer<typeof gold>;

const sample = z.object({
  conversation_id: z.string(),
  reason_code: z.string(),
  language: z.enum(LANGUAGES),
  city: z.string(),
  brand: z.string(),
  customer_turns: z.array(z.string()),
  gold,
});
export type Sample = z.infer<typeof sample>;

export function loadSamples(): Sample[] {
  return readFileSync(FILE, "utf8")
    .trim()
    .split("\n")
    .map((line) => sample.parse(JSON.parse(line)));
}
