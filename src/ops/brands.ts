import { and, count, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { LANGUAGES } from "@/agent/language";
import { CHOICES, STANDARD, TONES, type BrandPolicy } from "@/agent/policy";
import type { Db } from "@/db/client";
import { brandPolicies, shipments, tenants } from "@/db/schema";

/** The settings of each brand, as the team sees and changes them. What they do is in src/agent/policy.ts. */

export interface Brand {
  name: string;
  /** Parcels of this brand that could not be delivered. */
  parcels: number;
  policy: BrandPolicy;
  /** Null for a brand that nobody has touched. */
  changed: { by: string; at: Date } | null;
}

/** The brands of our own TMS account. Test runs over the API bring their own account and use the standard settings. */
export async function listBrands(db: Db): Promise<Brand[]> {
  const rows = await db
    .select({
      name: shipments.brand,
      parcels: count(),
      policy: brandPolicies.policy,
      by: brandPolicies.changedBy,
      at: brandPolicies.changedAt,
    })
    .from(shipments)
    .leftJoin(brandPolicies, and(eq(brandPolicies.tenantId, shipments.tenantId), eq(brandPolicies.brand, shipments.brand)))
    .where(eq(shipments.tenantId, ourAccount(db)))
    .groupBy(shipments.brand, brandPolicies.policy, brandPolicies.changedBy, brandPolicies.changedAt)
    .orderBy(sql`lower(${shipments.brand})`);
  return rows.map(({ name, parcels, policy, by, at }) => ({
    name,
    parcels,
    policy: policy ?? STANDARD,
    changed: by && at ? { by, at } : null,
  }));
}

const ourAccount = (db: Db) => db.select({ id: tenants.id }).from(tenants).where(eq(tenants.kind, "own")).orderBy(desc(tenants.createdAt)).limit(1);

/** In the order of our lists, and each value once. So "is this the standard?" is a simple question. */
const some = <T extends string>(all: readonly T[]) => z.array(z.enum(all)).transform((given) => all.filter((one) => given.includes(one)));

const brandPolicy = z.object({
  tone: z.enum(TONES),
  may: some(CHOICES),
  languages: some(LANGUAGES).refine((languages) => languages.length > 0, "Please choose at least one language."),
}) satisfies z.ZodType<BrandPolicy, unknown>;

/** Counts from the next message on, also in chats that have begun. Returns what is wrong, or null. */
export async function savePolicy(
  db: Db,
  { username }: { username: string },
  brand: string,
  wish: { tone: unknown; may: unknown; languages: unknown },
): Promise<string | null> {
  const { success, data: policy, error } = brandPolicy.safeParse(wish);
  if (!success) return error.issues[0]?.message ?? "Please check the form.";
  const [parcel] = await db
    .select({ tenantId: shipments.tenantId })
    .from(shipments)
    .where(and(eq(shipments.tenantId, ourAccount(db)), eq(shipments.brand, brand)))
    .limit(1);
  if (!parcel) return "We have no parcels of this brand.";
  const row = { policy, changedBy: username, changedAt: sql`now()` };
  await db
    .insert(brandPolicies)
    .values({ ...parcel, brand, ...row })
    .onConflictDoUpdate({ target: [brandPolicies.tenantId, brandPolicies.brand], set: row });
  return null;
}
