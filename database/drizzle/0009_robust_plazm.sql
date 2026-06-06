ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "first_name" text NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "last_name" text NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "email" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "linkedin_url" text;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "client_response" text;--> statement-breakpoint
ALTER TABLE "leads" DROP COLUMN IF EXISTS "name";--> statement-breakpoint
ALTER TABLE "leads" DROP COLUMN IF EXISTS "contact";--> statement-breakpoint
ALTER TABLE "leads" DROP COLUMN IF EXISTS "description";