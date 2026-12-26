import { connect } from "@/db/client";
import { syncFeed } from "@/ingest/sync-feed";
import { env } from "@/lib/env";
import { ownTenant, tmsForTenant } from "@/tms/tenants";

/** Reads our own TMS account's feed into the database. Run it again and it adds nothing. */
const { DATABASE_URL, TMS_API_KEY } = env();
if (!TMS_API_KEY) throw new Error("Set TMS_API_KEY in .env.local");

const { db, close } = connect(DATABASE_URL);
const tenant = await ownTenant(db, TMS_API_KEY);
const startedAt = Date.now();
const result = await syncFeed({ db, tms: await tmsForTenant(db, tenant.id, "background") }, tenant.id, {
  deadline: startedAt + 10 * 60_000,
});
console.log({ ...result, seconds: Math.round((Date.now() - startedAt) / 1000) });
await close();
