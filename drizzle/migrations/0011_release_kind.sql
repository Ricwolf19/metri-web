ALTER TABLE "app_release" ADD COLUMN "kind" text DEFAULT 'apk' NOT NULL;--> statement-breakpoint
ALTER TABLE "app_release" ADD COLUMN "apk_tag" text;