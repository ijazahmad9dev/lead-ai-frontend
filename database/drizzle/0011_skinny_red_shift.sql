ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "sdr_message" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "lead_message" text;