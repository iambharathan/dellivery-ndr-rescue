import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { connect } from "@/db/client";
import { TEMPLATE_DATABASE, TEST_ENV } from "./test-env";

/** Builds a fresh, migrated database that every test copies. This also tests the migrations. */
export default async function setup() {
  const admin = postgres(TEST_ENV.DATABASE_URL, { max: 1, onnotice: () => {} });
  try {
    await admin`select 1`;
  } catch (error) {
    await admin.end();
    throw new Error("The tests need Postgres. Start it with: pnpm db:up", { cause: error });
  }
  // Copies left behind by a run that was killed.
  const stale = await admin<{ datname: string }[]>`
    select datname from pg_database where datname like 'rescue_test_%'`;
  for (const { datname } of stale) await admin.unsafe(`drop database "${datname}" with (force)`);

  await admin.unsafe(`create database "${TEMPLATE_DATABASE}"`);
  await admin.end();

  const url = new URL(TEST_ENV.DATABASE_URL);
  url.pathname = `/${TEMPLATE_DATABASE}`;
  const { db, close } = connect(url.toString(), 1);
  await migrate(db, { migrationsFolder: "./drizzle" });
  await close();
}
