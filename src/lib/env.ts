import { z } from "zod";

/** AES-256 needs exactly 32 bytes. */
const encryptionKey = z.string().refine((v) => Buffer.from(v, "base64").length === 32, {
  message: "must be 32 bytes in base64 (openssl rand -base64 32)",
});

const schema = z.object({
  DATABASE_URL: z
    .url({ protocol: /^postgres(ql)?$/ })
    .refine((url) => !decodeURI(url).includes("[YOUR-"), "still has the placeholder instead of the password"),
  TMS_BASE_URL: z.url().default("https://em6eedf3kv.ap-south-1.awsapprunner.com"),
  TMS_API_KEY: z.string().min(1).optional(),
  APP_ENCRYPTION_KEY: encryptionKey,
  /** Where customers can reach a person. The agent gives it when it ends a chat. */
  OPS_CONTACT: z.string().min(1).default("support@dellivery.example"),
  /** The assignment's test hooks under /api/eval. Off unless somebody switches them on. */
  EVAL_HOOKS_ENABLED: z.stringbool().default(false),
  /** Lets the database's scheduler call /api/cron. Without it, nobody can. */
  CRON_SECRET: z.string().min(20).optional(),
  /** Reads the messages that our rules cannot. Without it, the rules work alone. */
  OPENAI_API_KEY: z.string().min(20).optional(),
  AI_MODEL: z.string().min(1).default("gpt-6-luna"),
  /** Calls in 24 hours, for everybody together. One costs about 0.00005 dollars. */
  AI_DAILY_LIMIT: z.coerce.number().int().min(0).default(3_000),
  /** For the cost of a rescue, see src/ops/cost.ts: rupees for one WhatsApp message, and for one US dollar. */
  MESSAGE_PRICE_INR: z.coerce.number().min(0).default(0.115),
  USD_INR: z.coerce.number().positive().default(93),
  /** How long a customer may be silent before the one reminder, and again before a person takes over. */
  REMIND_AFTER_MINUTES: z.coerce.number().int().min(1).default(120),
});

export type Env = z.infer<typeof schema>;

let cached: Env | undefined;

/**
 * Reads the configuration once and stops with a clear message if something is missing.
 * The message names the variables but never prints their values.
 */
export function env(): Env {
  if (cached) return cached;
  // An empty value in .env.local means "not set".
  const given = Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== ""));
  const parsed = schema.safeParse(given);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    throw new Error(`Configuration problem. See .env.example.\n  ${problems.join("\n  ")}`);
  }
  cached = parsed.data;
  return cached;
}
