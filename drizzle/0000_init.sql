CREATE TABLE "feed_state" (
	"tenant_id" uuid PRIMARY KEY NOT NULL,
	"full_walk_needed" boolean DEFAULT true NOT NULL,
	"next_page" integer,
	"last_total" integer,
	"last_full_walk_at" timestamp with time zone,
	"last_sync_at" timestamp with time zone,
	"lease_until" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "feed_state" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "ndr_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"shipment_id" uuid NOT NULL,
	"ndr_id" text NOT NULL,
	"reason_code" text NOT NULL,
	"courier_remark" text NOT NULL,
	"attempt_no" integer NOT NULL,
	"attempted_at" timestamp with time zone NOT NULL,
	"source" text NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ndr_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "shipments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"awb" text NOT NULL,
	"brand" text NOT NULL,
	"status" text NOT NULL,
	"cod_amount" numeric(10, 2) NOT NULL,
	"payment_mode" text NOT NULL,
	"payment_link" text,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"preferred_language" text,
	"address_line1" text NOT NULL,
	"landmark" text,
	"city" text NOT NULL,
	"pincode" text NOT NULL,
	"items" jsonb NOT NULL,
	"next_attempt_date" date,
	"next_attempt_slot" text,
	"opted_out" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "shipments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"tms_key_hash" text NOT NULL,
	"tms_key_encrypted" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tenants_tms_key_hash_unique" UNIQUE("tms_key_hash")
);
--> statement-breakpoint
ALTER TABLE "tenants" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "timeline_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"tenant_id" uuid NOT NULL,
	"shipment_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"actor" text NOT NULL,
	"summary" text NOT NULL,
	"data" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "timeline_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "tms_calls" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"tenant_id" uuid NOT NULL,
	"method" text NOT NULL,
	"route" text NOT NULL,
	"awb" text,
	"attempt" integer NOT NULL,
	"outcome" text NOT NULL,
	"http_status" integer,
	"detail" text,
	"replayed" boolean DEFAULT false NOT NULL,
	"latency_ms" integer NOT NULL,
	"waited_ms" integer NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tms_calls" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "tms_rate_windows" (
	"tenant_id" uuid PRIMARY KEY NOT NULL,
	"window_index" bigint NOT NULL,
	"used" integer NOT NULL,
	"blocked_until" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "tms_rate_windows" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "tms_writes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seq" bigserial NOT NULL,
	"tenant_id" uuid NOT NULL,
	"shipment_id" uuid NOT NULL,
	"action" text NOT NULL,
	"payload" jsonb NOT NULL,
	"idempotency_key" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"requested_by" text NOT NULL,
	"sends" integer DEFAULT 0 NOT NULL,
	"lease_until" timestamp with time zone,
	"next_try_at" timestamp with time zone DEFAULT now() NOT NULL,
	"confirmed_via" text,
	"error_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"settled_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "tms_writes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "feed_state" ADD CONSTRAINT "feed_state_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ndr_events" ADD CONSTRAINT "ndr_events_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ndr_events" ADD CONSTRAINT "ndr_events_shipment_id_shipments_id_fk" FOREIGN KEY ("shipment_id") REFERENCES "public"."shipments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "timeline_events" ADD CONSTRAINT "timeline_events_shipment_id_shipments_id_fk" FOREIGN KEY ("shipment_id") REFERENCES "public"."shipments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tms_calls" ADD CONSTRAINT "tms_calls_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tms_rate_windows" ADD CONSTRAINT "tms_rate_windows_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tms_writes" ADD CONSTRAINT "tms_writes_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tms_writes" ADD CONSTRAINT "tms_writes_shipment_id_shipments_id_fk" FOREIGN KEY ("shipment_id") REFERENCES "public"."shipments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ndr_events_tenant_ndr" ON "ndr_events" USING btree ("tenant_id","ndr_id");--> statement-breakpoint
CREATE INDEX "ndr_events_shipment" ON "ndr_events" USING btree ("shipment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "shipments_tenant_awb" ON "shipments" USING btree ("tenant_id","awb");--> statement-breakpoint
CREATE INDEX "timeline_events_shipment" ON "timeline_events" USING btree ("shipment_id","id");--> statement-breakpoint
CREATE INDEX "tms_calls_tenant_at" ON "tms_calls" USING btree ("tenant_id","at");--> statement-breakpoint
CREATE UNIQUE INDEX "tms_writes_one_open_per_action" ON "tms_writes" USING btree ("shipment_id","action") WHERE status in ('pending', 'unknown', 'needs_human');--> statement-breakpoint
CREATE UNIQUE INDEX "tms_writes_key" ON "tms_writes" USING btree ("tenant_id","idempotency_key") WHERE status <> 'rejected';--> statement-breakpoint
CREATE INDEX "tms_writes_due" ON "tms_writes" USING btree ("next_try_at") WHERE status in ('pending', 'unknown', 'needs_human');