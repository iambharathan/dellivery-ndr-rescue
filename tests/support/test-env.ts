/** Settings for tests only. The key below protects nothing: it encrypts made-up keys in throwaway databases. */
export const TEST_ENV = {
  DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgres://rescue:rescue@localhost:5439/rescue",
  APP_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString("base64"),
};

/** Migrated once per run. Every test then gets its own copy. */
export const TEMPLATE_DATABASE = "rescue_test_template";
