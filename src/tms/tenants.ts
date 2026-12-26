import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { tenants, tmsCalls, type Tenant } from "@/db/schema";
import { decrypt, encrypt, sha256 } from "@/lib/crypto";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { TmsClient, type TmsTiming } from "./client";
import { PgRateLimiter, TMS_LIMIT, type Lane } from "./rate-limiter";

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
  baseUrl?: string;
  timing?: Partial<TmsTiming>;
  limit?: typeof TMS_LIMIT;
}

/** A TMS client for one tenant, with the shared rate limit and the call log connected. */
export function tmsFor(
  db: Db,
  tenant: Tenant,
  lane: Lane = "interactive",
  { baseUrl = env().TMS_BASE_URL, timing, limit = TMS_LIMIT }: TmsSettings = {},
): TmsClient {
  return new TmsClient({
    baseUrl,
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

/** The same, when all we have is the tenant's id. */
export async function tmsForTenant(
  db: Db,
  tenantId: string,
  lane?: Lane,
  settings?: TmsSettings,
): Promise<TmsClient> {
  const tenant = await db.query.tenants.findFirst({ where: eq(tenants.id, tenantId) });
  if (!tenant) throw new Error(`Unknown tenant ${tenantId}`);
  return tmsFor(db, tenant, lane, settings);
}
