CREATE TABLE "message" (
	"id" text PRIMARY KEY NOT NULL,
	"content" jsonb NOT NULL,
	"audience" jsonb NOT NULL,
	"trigger" text NOT NULL,
	"send_on" text,
	"delay_days" integer,
	"status" text DEFAULT 'draft' NOT NULL,
	"activated_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "message_delivery" (
	"message_id" text NOT NULL,
	"user_id" text NOT NULL,
	"period" text NOT NULL,
	"batch" text NOT NULL,
	"claimed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	CONSTRAINT "message_delivery_message_id_user_id_period_pk" PRIMARY KEY("message_id","user_id","period")
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "news_emails" boolean;--> statement-breakpoint
ALTER TABLE "message_delivery" ADD CONSTRAINT "message_delivery_message_id_message_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."message"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message_delivery" ADD CONSTRAINT "message_delivery_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "message_delivery_user_idx" ON "message_delivery" USING btree ("user_id");