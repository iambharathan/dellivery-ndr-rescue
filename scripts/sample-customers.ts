import { connect } from "@/db/client";
import { env } from "@/lib/env";
import { ownTenant, tmsForTenant } from "@/tms/tenants";
import { playCustomers } from "../evals/sample-customers";
import { loadSamples } from "../evals/samples";

/**
 * Lets the sample customers of the pilot pack answer in the chats that nobody has answered yet:
 *   pnpm customers             on this computer
 *   pnpm live:customers        on the live site
 */
const { DATABASE_URL, TMS_API_KEY } = env();
if (!TMS_API_KEY) throw new Error("Without TMS_API_KEY there are no parcels of our own");

const { db, close } = connect(DATABASE_URL);
const { id } = await ownTenant(db, TMS_API_KEY);
// The rules understand all the samples, so this needs no AI.
const deps = { db, tmsFor: (tenantId: string) => tmsForTenant(db, tenantId, "background") };
let played = 0;
for await (const { awb, sample } of playCustomers(deps, id, loadSamples())) {
  console.log(`${awb}  ${sample.language.padEnd(9)} ${sample.gold.action}`);
  played++;
}
console.log(`${played} customers have answered, or kept silent`);
await close();
