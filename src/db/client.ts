import { attachDatabasePool } from "@vercel/functions";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import * as schema from "./schema";
import { SUPABASE_ROOT_CA } from "./supabase-ca";

export type Db = NodePgDatabase<typeof schema>;
/** A transaction. Functions that take a `Tx` must run inside one. */
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/**
 * Supabase's pooler hands every transaction a different connection. It gets confused when a second
 * query arrives on a connection before the first one is answered, and may then return the wrong
 * rows. The `pg` driver never does that. The faster `postgres.js` does it all the time.
 */
export function connect(url: string, max = 5): { db: Db; close: () => Promise<void> } {
  const pool = new Pool({
    ...addressOf(url),
    max,
    // Servers come and go. Give unused connections back, and do not wait forever for a new one.
    // On Vercel the server stays awake, and is counted, until the last one is closed. So do it soon.
    idleTimeoutMillis: 1_000,
    connectionTimeoutMillis: 10_000,
  });
  // The pool replaces a connection that breaks while nobody uses it. Unheard, the error would end the server.
  pool.on("error", (error) => log.warn("db.connection_lost", { error }));
  // Vercel freezes a server between requests. This closes its unused connections first.
  if (process.env.VERCEL) attachDatabasePool(pool);
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}

/** Supabase must prove who it is with its own certificate. For any other database, the address decides. */
export function addressOf(url: string): { connectionString: string; ssl?: { ca: string } } {
  const address = new URL(url);
  if (!/\.supabase\.(com|co)$/.test(address.hostname)) return { connectionString: url };
  address.searchParams.delete("sslmode"); // It would win over the certificate.
  return { connectionString: address.toString(), ssl: { ca: SUPABASE_ROOT_CA } };
}

// `next dev` reloads modules on every edit. Keeping the pool on globalThis avoids leaking connections.
const shared = globalThis as unknown as { ndrDb?: Db };

export function db(): Db {
  shared.ndrDb ??= connect(env().DATABASE_URL).db;
  return shared.ndrDb;
}
