/**
 * One JSON line per event. Personal data and secrets are masked here, in one place, so no caller
 * can leak them by accident. This is the second guard: callers should log ids and codes, not content.
 */

/**
 * Fields that hold personal data or secrets, whatever they contain. Matched on the end of the name
 * without underscores, so customer_name, customerName and address_line1 are all covered.
 */
const PRIVATE_FIELD =
  /(name|phone|mobile|email|address|line1|landmark|text|body|payload|apikey|authorization|password|secret|token)$/;
const isPrivate = (field: string) => PRIVATE_FIELD.test(field.toLowerCase().replace(/[_-]/g, ""));

/** An Indian mobile number, with or without +91, spaces or dashes. AWBs keep their digits. */
const PHONE = /(?<![\w])(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\w)/g;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
const BEARER = /Bearer\s+\S+/gi;
const URL_PASSWORD = /(\w+:\/\/[^:/\s]+:)[^@/\s]+@/g;

export function maskText(text: string): string {
  return text
    .replace(BEARER, "Bearer [secret]")
    .replace(URL_PASSWORD, "$1[secret]@")
    .replace(EMAIL, "[email]")
    .replace(PHONE, "[phone]");
}

export function maskFields(value: unknown): unknown {
  if (typeof value === "string") return maskText(value);
  if (value instanceof Error) return maskError(value);
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(maskFields);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, isPrivate(k) ? "[masked]" : maskFields(v)]),
    );
  }
  return value;
}

/**
 * When a query fails, Drizzle puts every value of that query in the error message: names, phones and
 * addresses. The cause underneath says what went wrong without them.
 */
function maskError(error: Error): unknown {
  if (!("params" in error)) return { name: error.name, message: maskText(error.message) };
  const cause = error.cause instanceof Error ? error.cause : null;
  return {
    name: "DatabaseError",
    code: (cause as { code?: string } | null)?.code,
    message: cause ? maskText(cause.message) : "A database query failed",
  };
}

type Level = "info" | "warn" | "error";

function write(level: Level, event: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({ at: new Date().toISOString(), level, event, ...(maskFields(fields) as object) });
  if (level === "info") console.log(line);
  else console.error(line);
}

export const log = {
  info: (event: string, fields?: Record<string, unknown>) => write("info", event, fields),
  warn: (event: string, fields?: Record<string, unknown>) => write("warn", event, fields),
  error: (event: string, fields?: Record<string, unknown>) => write("error", event, fields),
};
