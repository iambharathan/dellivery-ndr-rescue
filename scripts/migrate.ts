import { migrate } from "drizzle-orm/node-postgres/migrator";
import { connect } from "@/db/client";
import { env } from "@/lib/env";
import { log } from "@/lib/log";

const { db, close } = connect(env().DATABASE_URL, 1);
await migrate(db, { migrationsFolder: "./drizzle" });
log.info("db.migrated");
await close();
