ALTER TABLE "conversations" ADD COLUMN "call_state" text;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "call_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "conversations_on_the_phone" ON "conversations" USING btree ("call_at") WHERE call_state in ('ringing', 'answered');