import { z } from "zod";

/** AES-256 needs exactly 32 bytes. */
const encryptionKey = z.string().refine((v) => Buffer.from(v, "base64").length === 32, {
  message: "must be 32 bytes in base64 (openssl rand -base64 32)",
});

const schema = z.object({
  DATABASE_URL: z
    .url({ protocol: /^postgres(ql)?$/ })
    .refine((url) => !decodeURI(url).includes("[YOUR-"), "still has the placeholder instead of the password"),
  TMS_BASE_URL: z.url().default("https://d2fx6o52qv8n2b.cloudfront.net"),
  TMS_API_KEY: z.string().min(1).optional(),
  APP_ENCRYPTION_KEY: encryptionKey,
  /** Where customers can reach a person. The agent gives it when it ends a chat. */
  OPS_CONTACT: z.string().min(1).default("support@dellivery.example"),
  /** The assignment's test hooks under /api/eval. Off unless somebody switches them on. */
  EVAL_HOOKS_ENABLED: z.stringbool().default(false),
  /** Lets the database's scheduler call /api/cron. Without it, nobody can. */
  CRON_SECRET: z.string().min(20).optional(),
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
