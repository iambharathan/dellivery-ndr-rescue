import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;
/** A transaction. Functions that take a `Tx` must run inside one. */
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export function connect(url: string, max = 5): { db: Db; close: () => Promise<void> } {
  const client = postgres(url, {
    max,
    // Supabase's connection pooler hands each transaction a different connection, so a statement
    // prepared on one would be missing on the next.
    prepare: false,
    onnotice: () => {},
  });
  return { db: drizzle(client, { schema }), close: () => client.end({ timeout: 5 }) };
}

// `next dev` reloads modules on every edit. Keeping the pool on globalThis avoids leaking connections.
const shared = globalThis as unknown as { ndrDb?: Db };

export function db(): Db {
  shared.ndrDb ??= connect(env().DATABASE_URL).db;
  return shared.ndrDb;
}
