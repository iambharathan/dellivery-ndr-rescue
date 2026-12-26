import { sql } from "drizzle-orm";
import {
  bigint,
  bigserial,
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { Speech } from "@/agent/aloud";
import type { Language } from "@/agent/language";
import type { BrandPolicy } from "@/agent/policy";
import type { Reading } from "@/agent/reading";
import type { Answer } from "@/ai/prompt";
import type { AgentState, ChatStatus } from "@/agent/state";
import type { WriteIntent } from "@/tms/types";

/**
 * The database tables.
 *
 * Two rules hold everywhere:
 * 1. Every row belongs to a tenant. A tenant is one TMS API key, so an evaluator's test run can
 *    never touch another run's data, or ours.
 * 2. Row level security is on with no policies. Supabase publishes a REST API over the public
 *    schema, and this keeps it shut. Our server connects as the table owner, which is not affected.
 */

const at = (name: string) => timestamp(name, { withTimezone: true });
const id = () => uuid("id").primaryKey().defaultRandom();
const tenantId = () =>
  uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" });

/** `own` tenants are polled for new failed deliveries. `eval` tenants belong to testers: never polled. */
export const tenants = pgTable("tenants", {
  id: id(),
  name: text("name").notNull(),
  kind: text("kind", { enum: ["own", "eval"] }).notNull(),
  tmsKeyHash: text("tms_key_hash").notNull().unique(),
  tmsKeyEncrypted: text("tms_key_encrypted").notNull(),
  /** The sandbox that knows this key. Empty until we have asked. See `findAccount` in src/tms/tenants.ts. */
  tmsBaseUrl: text("tms_base_url"),
  createdAt: at("created_at").notNull().defaultNow(),
  /** When the test hooks were last called with this key. See src/chat/test-runs.ts. */
  lastTestAt: at("last_test_at"),
}).enableRLS();

/**
 * How many TMS calls each tenant has made in the current minute. It lives in the database because
 * serverless functions share no memory, and the TMS counts all of them together.
 */
export const tmsRateWindows = pgTable("tms_rate_windows", {
  tenantId: tenantId().primaryKey(),
  windowIndex: bigint("window_index", { mode: "number" }).notNull(),
  used: integer("used").notNull(),
  blockedUntil: at("blocked_until"),
}).enableRLS();

/** The parcel, as the TMS last told us. */
export const shipments = pgTable(
  "shipments",
  {
    id: id(),
    tenantId: tenantId(),
    awb: text("awb").notNull(),
    brand: text("brand").notNull(),
    status: text("status").notNull(),
    codAmount: numeric("cod_amount", { precision: 10, scale: 2, mode: "number" }).notNull(),
    paymentMode: text("payment_mode").notNull(),
    paymentLink: text("payment_link"),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    preferredLanguage: text("preferred_language"),
    addressLine1: text("address_line1").notNull(),
    landmark: text("landmark"),
    city: text("city").notNull(),
    pincode: text("pincode").notNull(),
    items: jsonb("items").$type<{ sku: string; name: string; qty: number }[]>().notNull(),
    nextAttemptDate: date("next_attempt_date", { mode: "string" }),
    nextAttemptSlot: text("next_attempt_slot"),
    optedOut: boolean("opted_out").notNull().default(false),
    createdAt: at("created_at").notNull().defaultNow(),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("shipments_tenant_awb").on(t.tenantId, t.awb)],
).enableRLS();

/** One failed delivery attempt. A parcel can fail more than once, so this is not the parcel itself. */
export const ndrEvents = pgTable(
  "ndr_events",
  {
    id: id(),
    tenantId: tenantId(),
    shipmentId: uuid("shipment_id")
      .notNull()
      .references(() => shipments.id, { onDelete: "cascade" }),
    ndrId: text("ndr_id").notNull(),
    reasonCode: text("reason_code").notNull(),
    courierRemark: text("courier_remark").notNull(),
    attemptNo: integer("attempt_no").notNull(),
    attemptedAt: at("attempted_at").notNull(),
    source: text("source", { enum: ["feed", "lookup"] }).notNull(),
    firstSeenAt: at("first_seen_at").notNull().defaultNow(),
  },
  // Reading the same event twice, from any source, changes nothing.
  (t) => [
    uniqueIndex("ndr_events_tenant_ndr").on(t.tenantId, t.ndrId),
    index("ndr_events_shipment").on(t.shipmentId),
  ],
).enableRLS();

/** What a brand wants from the agent, see src/agent/policy.ts. Brands without a row have the standard settings. */
export const brandPolicies = pgTable(
  "brand_policies",
  {
    tenantId: tenantId(),
    brand: text("brand").notNull(),
    policy: jsonb("policy").$type<BrandPolicy>().notNull(),
    changedBy: text("changed_by").notNull(),
    changedAt: at("changed_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.tenantId, t.brand] })],
).enableRLS();

/** Where the feed sync got to. See src/ingest/sync-feed.ts. */
export const feedState = pgTable("feed_state", {
  tenantId: tenantId().primaryKey(),
  /** True until every page has been read once, and again after an interrupted run. */
  fullWalkNeeded: boolean("full_walk_needed").notNull().default(true),
  /** The next page of an unfinished full walk. Null means start from the last page. */
  nextPage: integer("next_page"),
  lastTotal: integer("last_total"),
  lastFullWalkAt: at("last_full_walk_at"),
  lastSyncAt: at("last_sync_at"),
  /** One sync at a time. Runs out by itself if the server dies. */
  leaseUntil: at("lease_until"),
}).enableRLS();

export const WRITE_ACTIONS = ["reattempt", "address", "prepaid", "rto", "opt_out"] as const;

/**
 * pending      saved, never sent
 * unknown      sent, but the TMS has not confirmed it: it may or may not have worked
 * needs_human  we stopped trying: a person must look
 * confirmed    the TMS confirmed it
 * rejected     the TMS clearly said no
 */
export const WRITE_STATUSES = ["pending", "unknown", "needs_human", "confirmed", "rejected"] as const;

/** Not settled yet. While a write is open, the same action cannot be requested again for that parcel. */
const isOpen = sql`status in ('pending', 'unknown', 'needs_human')`;

/**
 * Every change we want to make in the TMS, saved before it is sent. See src/writes.
 */
export const tmsWrites = pgTable(
  "tms_writes",
  {
    id: id(),
    /** Writes for one parcel are sent in this order. */
    seq: bigserial("seq", { mode: "number" }).notNull(),
    tenantId: tenantId(),
    shipmentId: uuid("shipment_id")
      .notNull()
      .references(() => shipments.id, { onDelete: "cascade" }),
    action: text("action", { enum: WRITE_ACTIONS }).notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    status: text("status", { enum: WRITE_STATUSES }).notNull().default("pending"),
    requestedBy: text("requested_by").notNull(),
    sends: integer("sends").notNull().default(0),
    /** A worker owns the write until this time. If the worker dies, the write is free again after it. */
    leaseUntil: at("lease_until"),
    nextTryAt: at("next_try_at").notNull().defaultNow(),
    /** How we learned that it worked: `reply`, or `replay` and `read_back` when a reply was lost. */
    confirmedVia: text("confirmed_via", { enum: ["reply", "replay", "read_back"] }),
    errorCode: text("error_code"),
    createdAt: at("created_at").notNull().defaultNow(),
    settledAt: at("settled_at"),
  },
  (t) => [
    // The database itself refuses a second open booking for the same parcel.
    uniqueIndex("tms_writes_one_open_per_action").on(t.shipmentId, t.action).where(isOpen),
    uniqueIndex("tms_writes_key").on(t.tenantId, t.idempotencyKey).where(sql`status <> 'rejected'`),
    index("tms_writes_due").on(t.nextTryAt).where(isOpen),
  ],
).enableRLS();

/** One row per HTTP call to the TMS, including every retry. No bodies, so no personal data. */
export const tmsCalls = pgTable(
  "tms_calls",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    tenantId: tenantId(),
    method: text("method").notNull(),
    route: text("route").notNull(),
    awb: text("awb"),
    attempt: integer("attempt").notNull(),
    outcome: text("outcome", { enum: ["ok", "rejected", "rate_limited", "no_answer"] }).notNull(),
    httpStatus: integer("http_status"),
    detail: text("detail"),
    replayed: boolean("replayed").notNull().default(false),
    latencyMs: integer("latency_ms").notNull(),
    waitedMs: integer("waited_ms").notNull(),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [index("tms_calls_tenant_at").on(t.tenantId, t.at), index("tms_calls_parcel").on(t.tenantId, t.awb)],
).enableRLS();

/** Everything that happened to a parcel, in order. Rows are only ever added. */
export const timelineEvents = pgTable(
  "timeline_events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    tenantId: tenantId(),
    shipmentId: uuid("shipment_id")
      .notNull()
      .references(() => shipments.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    actor: text("actor").notNull(),
    summary: text("summary").notNull(),
    data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [index("timeline_events_shipment").on(t.shipmentId, t.id)],
).enableRLS();

/** Changes that were agreed on, until we have told the customer how it went. */
export interface Accepted {
  changes: { intent: WriteIntent; writeId: string | null; refused: string | null }[];
  /** We already said "not confirmed yet". Do not say it again. */
  toldToWait: boolean;
  /** A person of the ops team made them. They see what went wrong, so the customer hears only good news. */
  byDesk?: boolean;
}

/** One chat about one failed delivery. */
export const conversations = pgTable(
  "conversations",
  {
    id: id(),
    tenantId: tenantId(),
    shipmentId: uuid("shipment_id")
      .notNull()
      .references(() => shipments.id, { onDelete: "cascade" }),
    ndrEventId: uuid("ndr_event_id")
      .notNull()
      .references(() => ndrEvents.id, { onDelete: "cascade" }),
    /**
     * `web`: a customer of ours, on our chat page. `eval`: a test run over the API.
     * `demo`: a test delivery that somebody has made in the console or on the "Try it" page.
     */
    channel: text("channel", { enum: ["web", "eval", "demo"] }).notNull(),
    status: text("status").$type<ChatStatus>().notNull(),
    language: text("language").$type<Language>().notNull(),
    /** What the agent remembers, see src/agent/state.ts. */
    state: jsonb("state").$type<AgentState>().notNull(),
    accepted: jsonb("accepted").$type<Accepted>(),
    /** One reminder, and only one: when we sent it. */
    remindedAt: at("reminded_at"),
    /** The agent's phone call to this customer: how it stands, and since when. See src/chat/call.ts. */
    callState: text("call_state", { enum: ["ringing", "answered", "declined", "missed", "ended"] }),
    callAt: at("call_at"),
    /** The person who has taken over this chat. As long as somebody has it, the agent says nothing. */
    handledBy: uuid("handled_by").references(() => opsUsers.id, { onDelete: "set null" }),
    /** When that person last did something here. A chat that was left alone goes back to the agent. */
    handledAt: at("handled_at"),
    /** One message at a time. Two quick messages are answered one after the other. */
    leaseToken: uuid("lease_token"),
    leaseUntil: at("lease_until"),
    createdAt: at("created_at").notNull().defaultNow(),
    updatedAt: at("updated_at").notNull().defaultNow(),
    resolvedAt: at("resolved_at"),
  },
  (t) => [
    // A new chat about a parcel replaces the old one. The database allows only one that is live.
    uniqueIndex("conversations_one_per_shipment").on(t.shipmentId).where(sql`status <> 'superseded'`),
    index("conversations_tenant_updated").on(t.tenantId, t.updatedAt),
    // The background job looks for silent customers every minute.
    index("conversations_open").on(t.updatedAt).where(sql`status = 'open'`),
    // And for calls that nobody has ended.
    index("conversations_on_the_phone").on(t.callAt).where(sql`call_state in ('ringing', 'answered')`),
  ],
).enableRLS();

/** Why a message is there, and what it means. For the people who look over the agent's shoulder. */
export interface Trace {
  /** The rule that the agent followed. */
  rule?: string;
  /** What we understood in a customer's message, and who read it. */
  reading?: Reading;
  readBy?: "rules" | "ai";
  /** What a person could answer, while a person has the chat. */
  suggestion?: Translated;
  /** The building blocks of an agent's message, and the same message in English. */
  says?: string[];
  english?: string;
  /** What the agent said when this message was part of a phone call. */
  spoken?: Speech;
  /** Who of the ops team wrote it. */
  by?: string;
}

/** Our own texts exist in every language, so the English one is exact. There is none when the text is English. */
export interface Translated {
  text: string;
  english?: string;
}

export const messages = pgTable(
  "messages",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    tenantId: tenantId(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    sender: text("sender", { enum: ["customer", "agent", "ops"] }).notNull(),
    text: text("text").notNull(),
    trace: jsonb("trace").$type<Trace>(),
    /** The customer's phone gives every message an id. If our reply is lost and it sends the message again, we know it. */
    clientId: uuid("client_id"),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [
    index("messages_conversation").on(t.conversationId, t.id),
    uniqueIndex("messages_client_id").on(t.conversationId, t.clientId),
  ],
).enableRLS();

/** The outcome while we leave the AI alone after a failure: nothing was sent, and nothing was paid. */
export const PAUSED = "paused";

/**
 * Every call to the AI model: what it was shown, what it said and what it cost. The prompt is the masked
 * one, so this table is also the proof of what has left our server.
 */
export const aiCalls = pgTable(
  "ai_calls",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    tenantId: tenantId(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    messageId: bigint("message_id", { mode: "number" })
      .notNull()
      .references(() => messages.id, { onDelete: "cascade" }),
    model: text("model").notNull(),
    prompt: text("prompt").notNull(),
    answer: jsonb("answer").$type<Answer>(),
    /** "answered", or why there is no answer. */
    outcome: text("outcome").notNull(),
    inputTokens: integer("input_tokens").notNull(),
    cachedTokens: integer("cached_tokens").notNull(),
    outputTokens: integer("output_tokens").notNull(),
    costUsd: numeric("cost_usd", { precision: 12, scale: 9, mode: "number" }),
    latencyMs: integer("latency_ms").notNull(),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [
    index("ai_calls_at").on(t.at),
    index("ai_calls_message").on(t.messageId),
    index("ai_calls_conversation").on(t.conversationId),
  ],
).enableRLS();

/** Numbers that said STOP to us. We never write to them again, about this parcel or any other. */
export const optOuts = pgTable(
  "opt_outs",
  {
    tenantId: tenantId(),
    /** The last ten digits, see src/lib/phone.ts. */
    phone: text("phone").notNull(),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.tenantId, t.phone] })],
).enableRLS();

/** Wrong passwords. Too many from one place, and that place has to wait. */
export const loginFailures = pgTable(
  "login_failures",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    /** A keyed hash of the IP address, not the address itself. */
    source: text("source").notNull(),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [index("login_failures_source").on(t.source, t.at)],
).enableRLS();

/** What the TMS said about a pincode. It is asked again after a day. */
export const pincodes = pgTable("pincodes", {
  pincode: text("pincode").primaryKey(),
  serviceable: boolean("serviceable").notNull(),
  checkedAt: at("checked_at").notNull().defaultNow(),
}).enableRLS();

/** When the background job has run, and what it did. If the last row is old, nobody new is contacted. */
export const jobRuns = pgTable(
  "job_runs",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    tookMs: integer("took_ms").notNull(),
    done: jsonb("done").$type<Record<string, number>>().notNull(),
    at: at("at").notNull().defaultNow(),
  },
  (t) => [index("job_runs_at").on(t.at)],
).enableRLS();

/** People who may open the console. */
export const opsUsers = pgTable("ops_users", {
  id: id(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: at("created_at").notNull().defaultNow(),
}).enableRLS();

export type Tenant = typeof tenants.$inferSelect;
export type Shipment = typeof shipments.$inferSelect;
export type NdrEvent = typeof ndrEvents.$inferSelect;
export type TmsWrite = typeof tmsWrites.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type AiCall = typeof aiCalls.$inferSelect;
