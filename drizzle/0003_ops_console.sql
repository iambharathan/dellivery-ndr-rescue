ALTER TABLE "conversations" ADD COLUMN "handled_by" uuid;--> statement-breakpoint
ALTER TABLE "conversations" ADD COLUMN "handled_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "last_test_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_handled_by_ops_users_id_fk" FOREIGN KEY ("handled_by") REFERENCES "public"."ops_users"("id") ON DELETE set null ON UPDATE no action;