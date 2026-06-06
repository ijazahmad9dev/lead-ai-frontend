ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "department" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "organization" text;