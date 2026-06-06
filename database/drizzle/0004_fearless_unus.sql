ALTER TABLE "user_model_usage" ADD COLUMN IF NOT EXISTS "ai_response" text;--> statement-breakpoint
ALTER TABLE "user_model_usage" ADD COLUMN IF NOT EXISTS "user_query" text;