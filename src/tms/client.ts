import { z } from "zod";
import { backoffMs, sleep } from "@/lib/sleep";
import { TmsNoAnswer, TmsRejected } from "./errors";
import type { RateLimiter } from "./rate-limiter";
import {
  parcelState,
  tmsNdr,
  tmsNdrPage,
  tmsPincode,
  type ParcelState,
  type TmsNdr,
  type TmsPincode,
  type WriteIntent,
} from "./types";

export interface TmsTiming {
  /** Give up on one reply after this long. Normal replies take 0.2 s, and 3.1 s at worst. */
  replyTimeoutMs: number;
  /** With less time left than this, do not ask at all. A write we cannot wait for only creates doubt. */
  minReplyMs: number;
  backoffBaseMs: number;
  backoffMaxMs: number;
  /** Time for one call including retries: enough to sit out a full one-minute rate limit. */
  budgetMs: number;
}

export const DEFAULT_TIMING: TmsTiming = {
  replyTimeoutMs: 5_000,
  minReplyMs: 1_000,
  backoffBaseMs: 250,
  backoffMaxMs: 8_000,
  budgetMs: 90_000,
};

/**
 * So many unclear answers in a row mean that the TMS is down, and not that we had bad luck: even a TMS that fails
 * every second call gets there only once in a thousand times. Then we stop. The customer is waiting for the truth,
 * and every try takes one of the 30 calls a minute that all parcels share. The background job goes on later.
 */
export const TRIES_IN_A_ROW = 10;

/** One HTTP call, as recorded for the timeline and the page "Health". It never holds a body. */
export interface TmsCall {
  method: string;
  route: string;
  awb: string | null;
  attempt: number;
  outcome: "ok" | "rejected" | "rate_limited" | "no_answer";
  httpStatus: number | null;
  detail: string | null;
  replayed: boolean;
  latencyMs: number;
  waitedMs: number;
}

export interface TmsClientOptions {
  baseUrl: string;
  apiKey: string;
  limiter: RateLimiter;
  timing?: Partial<TmsTiming>;
  onCall?: (call: TmsCall) => Promise<void>;
}

export interface CallOptions {
  /** Absolute time (ms) by which we must have an answer or give up. */
  deadline?: number;
}

export interface NdrPage {
  ndrs: TmsNdr[];
  /** How many rows we could not read. */
  unreadable: number;
  total: number;
  nextPage: number | null;
}

interface Request<T> {
  method: "GET" | "POST";
  /** The path with `{awb}` left in, for logs and statistics. */
  route: string;
  path: string;
  awb?: string;
  body?: unknown;
  idempotencyKey?: string;
  /** A POST that may be sent again although the first one may have worked. */
  isRepeatable?: boolean;
  reply: z.ZodType<T>;
  /** Called when the request is about to leave, after any rate limit wait. */
  beforeSend?: () => Promise<void>;
}

export const FEED_PAGE_SIZE = 50;
/** The detail of a `TmsNoAnswer` when we ran out of time before anything went wrong. */
export const NO_TIME_LEFT = "NO_TIME_LEFT";

const WRITE_PATHS: Record<WriteIntent["action"], string> = {
  reattempt: "reattempt",
  address: "address",
  prepaid: "payment-mode",
  rto: "rto",
  opt_out: "opt-out",
};

function writeBody(intent: WriteIntent): unknown {
  switch (intent.action) {
    case "reattempt":
      return { date: intent.date, slot: intent.slot, note: intent.note };
    case "address":
      return {
        line1: intent.line1,
        landmark: intent.landmark,
        city: intent.city,
        pincode: intent.pincode,
      };
    case "prepaid":
      return { mode: "prepaid" };
    case "rto":
      return { reason: intent.reason };
    case "opt_out":
      return {};
  }
}

/**
 * The only code that talks to the TMS.
 *
 * Reads are retried here, ten times or until the deadline. A write that gets no clear answer is NOT retried here:
 * it may have worked, so the caller (src/writes/settle.ts) must look at the parcel first.
 */
export class TmsClient {
  private readonly timing: TmsTiming;

  constructor(private readonly options: TmsClientOptions) {
    this.timing = { ...DEFAULT_TIMING, ...options.timing };
  }

  async listOpenNdrs(page: number, options?: CallOptions): Promise<NdrPage> {
    const { value } = await this.call(
      {
        method: "GET",
        route: "/v1/ndr",
        path: `/v1/ndr?status=open&page=${page}&per_page=${FEED_PAGE_SIZE}`,
        reply: tmsNdrPage,
      },
      options,
    );
    const rows = value.data.map((row) => tmsNdr.safeParse(row));
    return {
      ndrs: rows.flatMap((r) => (r.success ? [r.data] : [])),
      unreadable: rows.filter((r) => !r.success).length,
      total: value.total,
      nextPage: value.next_page,
    };
  }

  /** The NDR of one parcel, open or closed. Null when the TMS does not know the AWB. */
  async findNdr(awb: string, options?: CallOptions): Promise<TmsNdr | null> {
    const { value } = await this.call(
      {
        method: "GET",
        route: "/v1/ndr?awb",
        path: `/v1/ndr?awb=${encodeURIComponent(awb)}`,
        awb,
        reply: tmsNdrPage.extend({ data: z.array(tmsNdr) }),
      },
      options,
    );
    // The latest attempt, in case the parcel has failed more than once.
    return value.data.toSorted((a, b) => b.attempt_no - a.attempt_no)[0] ?? null;
  }

  async getParcel(awb: string, options?: CallOptions): Promise<ParcelState> {
    const { value } = await this.call(
      {
        method: "GET",
        route: "/v1/shipments/{awb}",
        path: `/v1/shipments/${encodeURIComponent(awb)}`,
        awb,
        reply: parcelState,
      },
      options,
    );
    return value;
  }

  async checkPincode(pincode: string, options?: CallOptions): Promise<TmsPincode> {
    const { value } = await this.call(
      {
        method: "GET",
        route: "/v1/pincodes/{pincode}",
        path: `/v1/pincodes/${encodeURIComponent(pincode)}`,
        reply: tmsPincode,
      },
      options,
    );
    return value;
  }

  /** Only in the sandbox: makes a parcel whose delivery has just failed. When a reply gets lost there is one more, and that hurts nobody. */
  async createTestNdr(ndr: { reason_code: string; language: string; customer_name: string }, options?: CallOptions): Promise<{ awb: string }> {
    const path = "/v1/sandbox/ndr";
    const { value } = await this.call(
      { method: "POST", route: path, path, body: ndr, isRepeatable: true, reply: z.object({ awb: z.string() }) },
      options,
    );
    return value;
  }

  /**
   * Sends one change. The key is required, so nobody can write without one by accident.
   * `replayed` is true when the TMS had already done it and is repeating its first reply.
   */
  async write(
    awb: string,
    intent: WriteIntent,
    options: CallOptions & { idempotencyKey: string; beforeSend?: () => Promise<void> },
  ): Promise<{ parcel: ParcelState; replayed: boolean }> {
    const path = WRITE_PATHS[intent.action];
    const { value, replayed } = await this.call(
      {
        method: "POST",
        route: `/v1/shipments/{awb}/${path}`,
        path: `/v1/shipments/${encodeURIComponent(awb)}/${path}`,
        awb,
        body: writeBody(intent),
        idempotencyKey: options.idempotencyKey,
        beforeSend: options.beforeSend,
        reply: parcelState,
      },
      options,
    );
    return { parcel: value, replayed };
  }

  private async call<T>(
    request: Request<T>,
    { deadline = Date.now() + this.timing.budgetMs }: CallOptions = {},
  ): Promise<{ value: T; replayed: boolean }> {
    let lastProblem = NO_TIME_LEFT;
    let unanswered = 0;
    for (let attempt = 1; ; attempt++) {
      const waitedMs = await this.options.limiter.take(deadline);
      if (deadline - Date.now() < this.timing.minReplyMs) throw new TmsNoAnswer(lastProblem, attempt > 1);
      await request.beforeSend?.();

      const startedAt = Date.now();
      const answer = await this.send(request, Math.min(this.timing.replyTimeoutMs, deadline - startedAt));
      await this.options.onCall?.({
        method: request.method,
        route: request.route,
        awb: request.awb ?? null,
        attempt,
        outcome: answer.outcome,
        httpStatus: answer.httpStatus,
        detail: "detail" in answer ? answer.detail : null,
        replayed: answer.outcome === "ok" && answer.replayed,
        latencyMs: Date.now() - startedAt,
        waitedMs,
      });

      switch (answer.outcome) {
        case "ok":
          return answer;
        case "rejected":
          throw new TmsRejected(answer.httpStatus, answer.detail, answer.message);
        case "rate_limited":
          // The TMS refused it at the door, so nothing happened. Hold every worker back, then go again.
          await this.options.limiter.pause(answer.retryAfterMs);
          continue;
        case "no_answer": {
          if (request.method === "POST" && !request.isRepeatable) throw new TmsNoAnswer(answer.detail, true);
          lastProblem = answer.detail;
          unanswered += 1;
          const waitMs = backoffMs(unanswered, this.timing.backoffBaseMs, this.timing.backoffMaxMs);
          if (unanswered >= TRIES_IN_A_ROW || Date.now() + waitMs >= deadline) throw new TmsNoAnswer(lastProblem, true);
          await sleep(waitMs);
        }
      }
    }
  }

  /** One request, one answer. Turns every way this can go into one of four outcomes. */
  private async send<T>(request: Request<T>, timeoutMs: number): Promise<Answer<T>> {
    let response: Response;
    let text: string;
    try {
      response = await fetch(new URL(request.path, this.options.baseUrl), {
        method: request.method,
        headers: {
          authorization: `Bearer ${this.options.apiKey}`,
          ...(request.body === undefined ? {} : { "content-type": "application/json" }),
          ...(request.idempotencyKey ? { "idempotency-key": request.idempotencyKey } : {}),
        },
        body: request.body === undefined ? undefined : JSON.stringify(request.body),
        signal: AbortSignal.timeout(Math.max(1, timeoutMs)),
        cache: "no-store",
      });
      text = await response.text();
    } catch (error) {
      return { outcome: "no_answer", httpStatus: null, detail: describeNetworkError(error) };
    }

    const httpStatus = response.status;
    const json = parseJson(text);
    if (response.ok) {
      const parsed = request.reply.safeParse(json);
      // A 200 we cannot read is not a yes. For a write, the caller will look at the parcel.
      if (!parsed.success) return { outcome: "no_answer", httpStatus, detail: "UNREADABLE_REPLY" };
      const replayed = response.headers.get("idempotent-replay") === "true";
      return { outcome: "ok", httpStatus, value: parsed.data, replayed };
    }
    if (httpStatus === 429) {
      return {
        outcome: "rate_limited",
        httpStatus,
        detail: "RATE_LIMITED",
        retryAfterMs: retryAfterMs(response.headers.get("retry-after")),
      };
    }
    const problem = errorBody.safeParse(json).data?.error;
    if (httpStatus >= 500 || httpStatus === 408) {
      return { outcome: "no_answer", httpStatus, detail: problem?.code ?? `HTTP_${httpStatus}` };
    }
    return {
      outcome: "rejected",
      httpStatus,
      detail: problem?.code ?? `HTTP_${httpStatus}`,
      message: problem?.message ?? "The TMS refused the request",
    };
  }
}

type Answer<T> =
  | { outcome: "ok"; httpStatus: number; value: T; replayed: boolean }
  | { outcome: "rejected"; httpStatus: number; detail: string; message: string }
  | { outcome: "rate_limited"; httpStatus: number; detail: string; retryAfterMs: number }
  | { outcome: "no_answer"; httpStatus: number | null; detail: string };

const errorBody = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Retry-After is in whole seconds. Without a usable value, wait a cautious five. */
function retryAfterMs(header: string | null): number {
  const seconds = Number(header);
  return header && Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : 5_000;
}

function describeNetworkError(error: unknown): string {
  if (!(error instanceof Error)) return "NETWORK_ERROR";
  if (error.name === "TimeoutError" || error.name === "AbortError") return "TIMEOUT";
  const cause = error.cause as { code?: unknown } | undefined;
  return typeof cause?.code === "string" ? cause.code : "NETWORK_ERROR";
}
