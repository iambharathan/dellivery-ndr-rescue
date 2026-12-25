import { connect as openSocket, createServer, type AddressInfo } from "node:net";
import { sql } from "drizzle-orm";
import { onTestFinished, describe, expect, it } from "vitest";
import { addressOf, connect } from "@/db/client";
import { TEST_ENV } from "../support/test-env";

/** Sits between the app and Postgres and counts the queries that wait for an answer on one connection. */
async function spyOnQueries() {
  let mostAtOnce = 0;
  const { hostname, port } = new URL(TEST_ENV.DATABASE_URL);
  const server = createServer((app) => {
    const postgres = openSocket(Number(port), hostname);
    let waiting = 0;
    let left = Buffer.alloc(0);
    let greeted = false; // The very first message has no type.
    app.on("data", (data) => {
      left = Buffer.concat([left, data]);
      for (;;) {
        const start = greeted ? 1 : 0;
        if (left.length < start + 4) break;
        const end = start + left.readInt32BE(start);
        if (left.length < end) break;
        // "Q" and "S" (Sync) end a query. The database answers each with "Z", ready for the next one.
        if (greeted && "QS".includes(String.fromCharCode(left[0]!))) mostAtOnce = Math.max(mostAtOnce, ++waiting);
        greeted = true;
        left = left.subarray(end);
      }
      postgres.write(data);
    });
    postgres.on("data", (data) => {
      // "Z", length 5, then the state. Good enough here, because our test data holds no such bytes.
      for (let i = data.indexOf("Z\0\0\0\x05"); i >= 0; i = data.indexOf("Z\0\0\0\x05", i + 1)) waiting = Math.max(0, waiting - 1);
      app.write(data);
    });
    for (const [one, other] of [[app, postgres], [postgres, app]] as const) {
      one.on("close", () => other.destroy()).on("error", () => other.destroy());
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  onTestFinished(() => void server.close());
  const url = new URL(TEST_ENV.DATABASE_URL);
  url.host = `127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { url: url.toString(), mostAtOnce: () => mostAtOnce };
}

describe("the database connection", () => {
  it("never carries two queries at once, because Supabase's pooler would mix up the answers", async () => {
    const spy = await spyOnQueries();
    const { db, close } = connect(spy.url, 2);
    const ask = (n: number) => db.execute<{ n: number }>(sql`select ${n}::int as n, pg_sleep(0.005)`);
    const answers = await Promise.all([
      ...Array.from({ length: 30 }, (_, n) => ask(n)),
      db.transaction((tx) => tx.execute<{ n: number }>(sql`select 30 as n`)),
    ]);
    await close();
    expect(answers.map(({ rows }) => rows[0]!.n)).toEqual(Array.from({ length: 31 }, (_, n) => n));
    expect(spy.mostAtOnce()).toBe(1);
  });

  it("leaves no prepared statement behind, because the pooler gives the next query another connection", async () => {
    const { db, close } = connect(TEST_ENV.DATABASE_URL, 1);
    const tables = db.select({ name: sql<string>`relname` }).from(sql`pg_class`).where(sql`relkind = ${"r"}`).limit(1);
    expect(await tables).toHaveLength(1);
    await db.transaction(async (tx) => void (await tx.execute(sql`select ${1}::int`)));
    const { rows } = await db.execute<{ n: number }>(sql`select count(*)::int as n from pg_prepared_statements`);
    await close();
    expect(rows[0]!.n).toBe(0);
  });

  it("accepts only Supabase's own certificate from Supabase, whatever the address says", () => {
    const pooler = "aws-0-ap-south-1.pooler.supabase.com:6543/postgres";
    expect(addressOf(`postgres://user:pass@${pooler}?sslmode=require`)).toEqual({
      connectionString: `postgres://user:pass@${pooler}`,
      ssl: { ca: expect.stringContaining("BEGIN CERTIFICATE") },
    });
    expect(addressOf(TEST_ENV.DATABASE_URL)).toEqual({ connectionString: TEST_ENV.DATABASE_URL });
    expect(addressOf("postgres://u:p@pooler.supabase.com.evil.example/db").ssl).toBeUndefined();
  });
});
