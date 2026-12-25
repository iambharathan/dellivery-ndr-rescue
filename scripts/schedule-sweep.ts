import { setTimeout as sleep } from "node:timers/promises";
import { sql } from "drizzle-orm";
import { z } from "zod";
import { connect } from "@/db/client";
import { env } from "@/lib/env";

/**
 * Makes the live database call the app's background sweep once a minute:
 *   pnpm live:schedule https://your-app.vercel.app
 *
 * It needs Supabase, which brings all three parts: pg_cron is the clock, pg_net makes the call, and
 * the Vault keeps our secret encrypted. (Vercel's own free scheduler runs only once a day.)
 * Running it again only updates what is there.
 */
const site = z.url({ protocol: /^https$/, error: "Give the address of the live site" }).parse(process.argv[2]);
const { DATABASE_URL, CRON_SECRET } = env();
if (!CRON_SECRET) throw new Error("Set CRON_SECRET in .env.live, to the same value as on Vercel");

const { db, close } = connect(DATABASE_URL, 1);
await db.transaction(async (tx) => {
  await tx.execute(sql`create extension if not exists pg_cron with schema pg_catalog`);
  await tx.execute(sql`create extension if not exists pg_net with schema extensions`);

  const remember = async (name: string, secret: string) => {
    const { rows } = await tx.execute<{ id: string }>(sql`select id from vault.secrets where name = ${name}`);
    if (rows[0]) await tx.execute(sql`select vault.update_secret(${rows[0].id}::uuid, ${secret})`);
    else await tx.execute(sql`select vault.create_secret(${secret}, ${name})`);
  };
  await remember("sweep_url", new URL("/api/cron/sweep", site).toString());
  await remember("sweep_secret", CRON_SECRET);

  await tx.execute(sql`
    select cron.schedule('sweep', '* * * * *', $job$
      select net.http_post(
        url := (select decrypted_secret from vault.decrypted_secrets where name = 'sweep_url'),
        headers := jsonb_build_object('Authorization',
          'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'sweep_secret')),
        timeout_milliseconds := 60000)
    $job$)`);
  await tx.execute(sql`
    select cron.schedule('forget-old-runs', '0 0 * * *', $job$
      delete from cron.job_run_details where end_time < now() - interval '2 days'
    $job$)`);
});

console.log("Scheduled. Waiting for the first call...");
const startedAt = new Date();
for (let i = 0; i < 25; i++) {
  await sleep(5_000);
  const { rows } = await db.execute<{ status_code: number | null; content: string | null; error_msg: string | null }>(sql`
    select status_code, content, error_msg from net._http_response
    where created > ${startedAt.toISOString()}::timestamptz order by created desc limit 1`);
  if (!rows[0]) continue;
  const { status_code, content, error_msg } = rows[0];
  console.log(`The site answered ${status_code ?? "nothing"}: ${content ?? error_msg}`);
  process.exitCode = status_code === 200 ? 0 : 1;
  break;
}
process.exitCode ??= 1;
await close();
