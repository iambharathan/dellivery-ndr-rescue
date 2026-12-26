CREATE TABLE "job_runs" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"took_ms" integer NOT NULL,
	"done" jsonb NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "job_runs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "job_runs_at" ON "job_runs" USING btree ("at");