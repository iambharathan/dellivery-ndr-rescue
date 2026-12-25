import { connect } from "@/db/client";
import { syncFeed } from "@/ingest/sync-feed";
import { env } from "@/lib/env";
import { ensureTenant, tmsFor } from "@/tms/tenants";

/** Reads our own TMS account's feed into the database. Run it again and it adds nothing. */
const { DATABASE_URL, TMS_API_KEY } = env();
if (!TMS_API_KEY) throw new Error("Set TMS_API_KEY in .env.local");

const { db, close } = connect(DATABASE_URL);
const tenant = await ensureTenant(db, { apiKey: TMS_API_KEY, kind: "own", name: "Dellivery pilot" });
const startedAt = Date.now();
const result = await syncFeed({ db, tms: tmsFor(db, tenant, "background") }, tenant.id, {
  deadline: startedAt + 10 * 60_000,
});
console.log({ ...result, seconds: Math.round((Date.now() - startedAt) / 1000) });
await close();
