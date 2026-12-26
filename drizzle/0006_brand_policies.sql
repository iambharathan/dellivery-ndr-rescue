CREATE TABLE "brand_policies" (
	"tenant_id" uuid NOT NULL,
	"brand" text NOT NULL,
	"policy" jsonb NOT NULL,
	"changed_by" text NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "brand_policies_tenant_id_brand_pk" PRIMARY KEY("tenant_id","brand")
);
--> statement-breakpoint
ALTER TABLE "brand_policies" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "brand_policies" ADD CONSTRAINT "brand_policies_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;