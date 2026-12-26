import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { addDays, isSunday, istDate } from "@/lib/ist";
import { FaultPlan } from "./faults";

/**
 * A stand-in for the TMS sandbox that can fail on command.
 *
 * The real sandbox loses replies too rarely to test against, and the evaluators say theirs does it
 * often. This one copies the behaviour we measured on 24 December 2026 (docs/tms-findings.md). The
 * tests in tests/contract run against both, so the copy cannot quietly drift from the original.
 */

export interface FakeNdr {
  ndr_id: string;
  awb: string;
  brand: string;
  reason_code: string;
  courier_remark: string;
  attempt_no: number;
  attempted_at: string;
  payment_mode: string;
  cod_amount: number;
  customer: { name: string; phone: string; preferred_language: string | null };
  address: { line1: string; landmark?: string | null; city: string; pincode: string };
  items: { sku: string; name: string; qty: number }[];
}

export interface FakeShipment {
  awb: string;
  brand: string;
  status: string;
  payment_mode: string;
  cod_amount: number;
  address: { line1: string; landmark?: string | null; city: string; pincode: string };
  next_attempt: { date: string; slot: string } | null;
  payment_link: string | null;
  opted_out: boolean;
  timeline: { at: string; event: string; detail: string }[];
}

interface FakeTenant {
  id: string;
  /** In the order the feed lists them. */
  ndrs: FakeNdr[];
  shipments: Map<string, FakeShipment>;
  replies: Map<string, unknown>;
  window: { index: number; used: number };
}

export interface FakeTmsOptions {
  rateLimit?: number;
  windowMs?: number;
  /** How long a "late" write takes to be done. */
  lateMs?: number;
  /** A worse TMS than the real one: when a reply is lost, the idempotency key is lost with it. */
  forgetsKeyOnLostReply?: boolean;
  now?: () => Date;
}

type Reply = { status: number; body: unknown; headers?: Record<string, string> };

const SLOTS = ["morning", "afternoon", "evening"];
/** The sandbox serves ten cities, and in each only the pincodes that end in 010 to 099. */
const CITIES: Record<string, string> = {
  "110": "Delhi",
  "226": "Lucknow",
  "302": "Jaipur",
  "400": "Mumbai",
  "411": "Pune",
  "500": "Hyderabad",
  "560": "Bengaluru",
  "600": "Chennai",
  "641": "Coimbatore",
  "800": "Patna",
};

export function isServiceable(pincode: string): boolean {
  return /^\d{3}0[1-9]\d$/.test(pincode) && pincode.slice(0, 3) in CITIES;
}

const fail = (status: number, code: string, message: string): Reply => ({
  status,
  body: { error: { code, message } },
});

export class FakeTms {
  readonly faults = new FaultPlan();
  /** Every request that got past the rate limit, for tests that count calls. */
  readonly requests: { method: string; path: string; key: string | null }[] = [];
  rateLimited = 0;
  /** Requests with a key that this TMS does not know. */
  strangers = 0;

  private readonly tenants = new Map<string, FakeTenant>();
  private readonly server: Server;
  private readonly late = new Map<NodeJS.Timeout, () => void>();
  private url = "";

  constructor(private readonly options: FakeTmsOptions = {}) {
    this.server = createServer((req, res) => {
      this.handle(req, res).catch((error: unknown) => {
        console.error("fake TMS bug:", error);
        res.destroy();
      });
    });
  }

  async start(port = 0): Promise<string> {
    await new Promise<void>((resolve) => this.server.listen(port, "127.0.0.1", resolve));
    this.url = `http://127.0.0.1:${(this.server.address() as AddressInfo).port}`;
    return this.url;
  }

  async stop(): Promise<void> {
    for (const timer of this.late.keys()) clearTimeout(timer);
    this.server.closeAllConnections();
    await new Promise((resolve) => this.server.close(resolve));
  }

  // --- For tests: set up data and look at the truth ---------------------------------------------

  createTenant(ndrCount = 0): string {
    const apiKey = `fake_${randomUUID()}`;
    this.tenants.set(apiKey, {
      id: `t${randomUUID().slice(0, 8)}`,
      ndrs: [],
      shipments: new Map(),
      replies: new Map(),
      window: { index: 0, used: 0 },
    });
    for (let i = 0; i < ndrCount; i++) this.addNdr(apiKey);
    return apiKey;
  }

  /** Adds a failed delivery at the end of the feed, as the real sandbox does. */
  addNdr(apiKey: string, given: Partial<FakeNdr> = {}): FakeNdr {
    const tenant = this.tenant(apiKey);
    const n = tenant.ndrs.length + 1;
    const ndr: FakeNdr = {
      ndr_id: `NDR${randomUUID().slice(0, 12).toUpperCase()}`,
      awb: `DLV${randomUUID().slice(0, 12).toUpperCase()}`,
      brand: "Wakefit",
      reason_code: "CUSTOMER_NOT_REACHABLE",
      courier_remark: "Phone switched off, no answer at door",
      attempt_no: 1,
      attempted_at: this.now().toISOString(),
      payment_mode: "COD",
      cod_amount: 399,
      customer: { name: `Customer ${n}`, phone: "9000000000", preferred_language: null },
      address: { line1: "108, Civil Lines", city: "Mumbai", pincode: "400013" },
      items: [{ sku: "SKU1", name: "Kurta", qty: 1 }],
      ...given,
    };
    tenant.ndrs.push(ndr);
    const before = tenant.shipments.get(ndr.awb);
    tenant.shipments.set(ndr.awb, {
      awb: ndr.awb,
      brand: ndr.brand,
      status: "NDR",
      payment_mode: ndr.payment_mode,
      cod_amount: ndr.cod_amount,
      address: ndr.address,
      next_attempt: null,
      payment_link: null,
      opted_out: before?.opted_out ?? false,
      timeline: [...(before?.timeline ?? []), this.event("DELIVERY_FAILED", ndr.reason_code)],
    });
    return ndr;
  }

  shipment(apiKey: string, awb: string): FakeShipment {
    const shipment = this.tenant(apiKey).shipments.get(awb);
    if (!shipment) throw new Error(`The fake TMS has no shipment ${awb}`);
    return shipment;
  }

  /** How many times the courier was told to go again. More than one per confirmation is a penalty. */
  bookings(apiKey: string, awb: string): number {
    return this.shipment(apiKey, awb).timeline.filter((e) => e.event === "REATTEMPT_SCHEDULED").length;
  }

  /** Lets every late request arrive now, and returns how many there were. */
  deliverLate(): number {
    const waiting = [...this.late];
    for (const [timer, arrive] of waiting) {
      clearTimeout(timer);
      arrive();
    }
    return waiting.length;
  }

  // --- The API ----------------------------------------------------------------------------------

  private async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const method = req.method ?? "GET";
    const url = new URL(req.url ?? "/", this.url || "http://fake");
    const text = await readBody(req);
    const send = ({ status, body, headers }: Reply) => {
      if (res.destroyed) return;
      res.writeHead(status, { "content-type": "application/json", ...headers }).end(JSON.stringify(body));
    };

    if (method === "POST" && url.pathname === "/v1/sandbox/tenants") {
      const apiKey = this.createTenant(20);
      return send({ status: 201, body: { tenant_id: this.tenant(apiKey).id, api_key: apiKey, ndr_events: 20 } });
    }

    const tenant = this.tenants.get(req.headers.authorization?.replace(/^Bearer /, "") ?? "");
    if (!tenant) {
      this.strangers += 1;
      return send(fail(401, "UNAUTHORIZED", "Missing or invalid API key"));
    }

    const turnAway = (seconds: number) => {
      this.rateLimited += 1;
      send({ ...fail(429, "RATE_LIMITED", "Too many requests"), headers: { "retry-after": `${seconds}` } });
    };
    const retryAfter = this.countCall(tenant);
    if (retryAfter > 0) return turnAway(retryAfter);

    const key = method === "POST" ? (req.headers["idempotency-key"]?.toString() ?? null) : null;
    this.requests.push({ method, path: url.pathname, key });

    const fault = this.faults.pick(method, url.pathname);
    const body: unknown = text ? JSON.parse(text) : {};
    const loseKey = this.options.forgetsKeyOnLostReply === true;
    switch (fault) {
      case "turned_away":
        return turnAway(1);
      case "error_before":
        return send(fail(500, "INTERNAL", "Upstream timeout"));
      case "hang_before":
        return;
      case "late": {
        const arrive = () => {
          this.late.delete(timer);
          this.answer(tenant, method, url, body, key);
        };
        const timer = setTimeout(arrive, this.options.lateMs ?? 1_000);
        this.late.set(timer, arrive);
        return;
      }
      case "error_after":
        this.answer(tenant, method, url, body, loseKey ? null : key);
        return send(fail(500, "INTERNAL", "Upstream timeout"));
      case "drop_after":
        this.answer(tenant, method, url, body, loseKey ? null : key);
        return void res.destroy();
      case "hang_after":
        this.answer(tenant, method, url, body, loseKey ? null : key);
        return;
      case null:
        return send(this.answer(tenant, method, url, body, key));
    }
  }

  /** The key is looked up first, across the whole account. Only successful replies are remembered. */
  private answer(tenant: FakeTenant, method: string, url: URL, body: unknown, key: string | null): Reply {
    if (key !== null && tenant.replies.has(key)) {
      return { status: 200, body: tenant.replies.get(key), headers: { "idempotent-replay": "true" } };
    }
    const reply = this.route(tenant, method, url, body as Record<string, unknown>);
    if (key !== null && reply.status < 300) tenant.replies.set(key, structuredClone(reply.body));
    return reply;
  }

  private route(tenant: FakeTenant, method: string, url: URL, body: Record<string, unknown>): Reply {
    const [, , area, id, action] = url.pathname.split("/");
    if (method === "GET" && area === "ndr") return this.listNdrs(tenant, url.searchParams);
    if (method === "GET" && area === "pincodes" && id && /^\d+$/.test(id)) {
      return { status: 200, body: { pincode: id, valid: /^\d{6}$/.test(id), serviceable: isServiceable(id) } };
    }
    if (method === "POST" && area === "sandbox" && id === "ndr") return this.freshNdr(tenant, body);
    if (area === "shipments" && id) {
      const shipment = tenant.shipments.get(id);
      if (!shipment) return fail(404, "NOT_FOUND", "No such shipment");
      if (method === "GET" && !action) {
        const { payment_link, ...read } = shipment;
        return { status: 200, body: payment_link ? { ...read, payment_link } : read };
      }
      if (method === "POST" && action) return this.change(shipment, action, body);
    }
    return fail(404, "NOT_FOUND", "No such route");
  }

  private listNdrs(tenant: FakeTenant, query: URLSearchParams): Reply {
    const isOpen = (ndr: FakeNdr) => tenant.shipments.get(ndr.awb)?.status === "NDR";
    const page = Math.max(1, Number(query.get("page") ?? 1));
    const perPage = Math.min(50, Math.max(1, Number(query.get("per_page") ?? 50)));
    const awb = query.get("awb");
    const matching = awb
      ? tenant.ndrs
          .filter((n) => n.awb === awb)
          .map((n) => ({ ...n, status: isOpen(n) ? "open" : "closed" }))
      : tenant.ndrs.filter((n) => isOpen(n) === (query.get("status") !== "closed"));
    const data = matching.slice((page - 1) * perPage, page * perPage);
    return {
      status: 200,
      body: {
        data,
        page,
        per_page: perPage,
        total: matching.length,
        next_page: page * perPage < matching.length ? page + 1 : null,
      },
    };
  }

  /** The sandbox gives every fresh NDR the same phone, address and remark, whatever the reason. */
  private freshNdr(tenant: FakeTenant, body: Record<string, unknown>): Reply {
    const apiKey = [...this.tenants].find(([, t]) => t === tenant)![0];
    const ndr = this.addNdr(apiKey, {
      reason_code: typeof body.reason_code === "string" ? body.reason_code : "CUSTOMER_NOT_REACHABLE",
      customer: {
        name: typeof body.customer_name === "string" ? body.customer_name : "Test Customer",
        phone: "9000000000",
        preferred_language: typeof body.language === "string" ? body.language : null,
      },
    });
    return { status: 201, body: ndr };
  }

  private change(s: FakeShipment, action: string, body: Record<string, unknown>): Reply {
    if (s.opted_out && action !== "opt-out") return fail(409, "OPTED_OUT", "Customer opted out of messages");
    switch (action) {
      case "reattempt": {
        const { date, slot, note } = body;
        const today = istDate(this.now());
        const last = addDays(today, 3);
        if (typeof slot !== "string" || !SLOTS.includes(slot)) {
          return fail(422, "BAD_SLOT", "slot must be morning, afternoon or evening");
        }
        if (typeof date !== "string" || !/^\d{4}-\d\d-\d\d$/.test(date) || date < today || date > last) {
          return fail(422, "BAD_DATE", `date must be between ${today} and ${last}`);
        }
        if (isSunday(date)) return fail(422, "SUNDAY", "No deliveries on Sunday");
        s.status = "REATTEMPT_SCHEDULED";
        s.next_attempt = { date, slot };
        s.timeline.push(this.event("REATTEMPT_SCHEDULED", `${date} ${slot}${note ? `: ${String(note)}` : ""}`));
        break;
      }
      case "address": {
        const { line1, landmark, city, pincode } = body;
        if (typeof line1 !== "string" || !line1) return fail(422, "BAD_ADDRESS", "line1 is required");
        if (typeof pincode !== "string" || !/^\d{6}$/.test(pincode)) {
          return fail(422, "BAD_PINCODE", "pincode must be 6 digits");
        }
        if (!isServiceable(pincode)) return fail(422, "NOT_SERVICEABLE", "We do not deliver to this pincode");
        s.address = {
          line1,
          landmark: typeof landmark === "string" ? landmark : null,
          city: typeof city === "string" ? city : s.address.city,
          pincode,
        };
        s.timeline.push(this.event("ADDRESS_UPDATED", `${line1}, ${pincode}`));
        break;
      }
      case "payment-mode":
        if (body.mode !== "prepaid") return fail(422, "BAD_MODE", "Only prepaid is supported");
        s.payment_mode = "PREPAID_PENDING";
        s.payment_link = `https://pay.dellivery.example/${s.awb}`;
        s.timeline.push(this.event("PAYMENT_LINK_SENT", s.payment_link));
        break;
      case "rto":
        // The old booking stays in next_attempt. The real sandbox does that too.
        s.status = "RTO_CONFIRMED";
        s.timeline.push(this.event("RTO_CONFIRMED", typeof body.reason === "string" ? body.reason : ""));
        break;
      case "opt-out":
        s.opted_out = true;
        s.timeline.push(this.event("CUSTOMER_OPTED_OUT", ""));
        break;
      default:
        return fail(404, "NOT_FOUND", "No such route");
    }
    const { awb, status, next_attempt, address, payment_mode, payment_link, opted_out } = s;
    return { status: 200, body: { awb, status, next_attempt, address, payment_mode, payment_link, opted_out } };
  }

  /** Counts the call. Returns 0 if it is allowed, or the seconds until the window turns over. */
  private countCall(tenant: FakeTenant): number {
    const windowMs = this.options.windowMs ?? 60_000;
    const now = Date.now();
    const index = Math.floor(now / windowMs);
    if (tenant.window.index !== index) tenant.window = { index, used: 0 };
    if (tenant.window.used >= (this.options.rateLimit ?? Infinity)) {
      return Math.ceil(((index + 1) * windowMs - now) / 1000);
    }
    tenant.window.used += 1;
    return 0;
  }

  private tenant(apiKey: string): FakeTenant {
    const tenant = this.tenants.get(apiKey);
    if (!tenant) throw new Error("The fake TMS does not know this key");
    return tenant;
  }

  private event(event: string, detail: string) {
    return { at: this.now().toISOString(), event, detail };
  }

  private now(): Date {
    return this.options.now?.() ?? new Date();
  }
}

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString("utf8");
}
