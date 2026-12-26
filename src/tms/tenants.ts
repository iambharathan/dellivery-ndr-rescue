import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { tenants, tmsCalls, type Tenant } from "@/db/schema";
import { decrypt, encrypt, sha256 } from "@/lib/crypto";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { TmsClient, type TmsTiming } from "./client";
import { TmsNoAnswer, TmsRejected } from "./errors";
import { PgRateLimiter, TMS_LIMIT, type Lane } from "./rate-limiter";

/**
 * The assignment has named two sandboxes: the first of these since 26 December 2026, and the second one before.
 * Both are running, and each knows only its own keys.
 */
const SANDBOXES = ["https://em6eedf3kv.ap-south-1.awsapprunner.com", "https://d2fx6o52qv8n2b.cloudfront.net"];

/** Where an account may live: in one of the two sandboxes, or at the one address in the settings. */
export function tmsAddresses(baseUrl = env().TMS_BASE_URL): string[] {
  return SANDBOXES.includes(new URL(baseUrl).origin) ? SANDBOXES : [baseUrl];
}

/** Finds the tenant that owns this TMS key, or creates it. The key is stored encrypted. */
export async function ensureTenant(
  db: Db,
  input: { apiKey: string; kind: Tenant["kind"]; name: string },
): Promise<Tenant> {
  const tmsKeyHash = sha256(input.apiKey);
  await db
    .insert(tenants)
    .values({
      name: input.name,
      kind: input.kind,
      tmsKeyHash,
      tmsKeyEncrypted: encrypt(input.apiKey, env().APP_ENCRYPTION_KEY),
    })
    .onConflictDoNothing({ target: tenants.tmsKeyHash });
  const tenant = await db.query.tenants.findFirst({ where: eq(tenants.tmsKeyHash, tmsKeyHash) });
  if (!tenant) throw new Error("The tenant is missing right after it was saved");
  return tenant;
}

/** Our own account in the TMS. Its key is in the settings (TMS_API_KEY), and its feed is the one we read. */
export function ownTenant(db: Db, apiKey: string): Promise<Tenant> {
  return ensureTenant(db, { apiKey, kind: "own", name: "Dellivery pilot" });
}

export interface TmsSettings {
  /** Where the account may live. With more than one address, `tmsForTenant` finds the right one. */
  addresses?: string[];
  timing?: Partial<TmsTiming>;
  limit?: typeof TMS_LIMIT;
}

/** A TMS client for one tenant at the first address, with the shared rate limit and the call log connected. */
export function tmsFor(
  db: Db,
  tenant: Tenant,
  lane: Lane = "interactive",
  { addresses = tmsAddresses(), timing, limit = TMS_LIMIT }: TmsSettings = {},
): TmsClient {
  return new TmsClient({
    baseUrl: addresses[0]!,
    apiKey: decrypt(tenant.tmsKeyEncrypted, env().APP_ENCRYPTION_KEY),
    limiter: new PgRateLimiter(db, tenant.id, limit[lane], limit.windowMs),
    timing,
    async onCall(call) {
      try {
        await db.insert(tmsCalls).values({ tenantId: tenant.id, ...call });
      } catch (error) {
        // Losing a statistics row must never lose a customer's booking.
        log.error("tms.call_not_recorded", { tenant_id: tenant.id, route: call.route, error });
      }
    },
  });
}

/** The same, at the address that knows the tenant's key. This is what the app uses. */
export async function tmsForTenant(
  db: Db,
  tenantId: string,
  lane?: Lane,
  settings: TmsSettings = {},
): Promise<TmsClient> {
  const tenant = await db.query.tenants.findFirst({ where: eq(tenants.id, tenantId) });
  if (!tenant) throw new Error(`Unknown tenant ${tenantId}`);
  return tmsFor(db, tenant, lane, { ...settings, addresses: [await findAccount(db, tenant, lane, settings)] });
}

/**
 * Which sandbox knows this key? A test run brings a key and no address, so we ask one after the other, and save the
 * answer with the tenant. When a new key starts several chats at the same moment, each of them asks. That is harmless.
 */
async function findAccount(db: Db, tenant: Tenant, lane: Lane | undefined, settings: TmsSettings): Promise<string> {
  const { addresses = tmsAddresses() } = settings;
  if (addresses.length === 1) return addresses[0]!;
  if (tenant.tmsBaseUrl && addresses.includes(tenant.tmsBaseUrl)) return tenant.tmsBaseUrl;

  let silent: string | undefined;
  for (const address of addresses) {
    try {
      const tms = tmsFor(db, tenant, lane, { ...settings, addresses: [address] });
      await tms.listOpenNdrs(1, { deadline: Date.now() + 5_000 });
      await db.update(tenants).set({ tmsBaseUrl: address }).where(eq(tenants.id, tenant.id));
      return address;
    } catch (error) {
      if (error instanceof TmsNoAnswer) silent ??= address;
      else if (!(error instanceof TmsRejected)) throw error;
    }
  }
  // Nobody has said yes. One that is down may still be the right one, so its key is not called wrong.
  return silent ?? addresses[0]!;
}
