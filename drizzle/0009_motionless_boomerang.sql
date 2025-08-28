CREATE TYPE "public"."notificationSenderType" AS ENUM('user', 'system');--> statement-breakpoint
CREATE TYPE "public"."notificationStatus" AS ENUM('sent', 'pending', 'read');--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sender_type" "notificationSenderType" DEFAULT 'system',
	"sender" uuid,
	"receiver" uuid NOT NULL,
	"context" varchar(255),
	"content" json,
	"status" "notificationStatus" DEFAULT 'pending',
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_sender_users_id_fk" FOREIGN KEY ("sender") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_receiver_users_id_fk" FOREIGN KEY ("receiver") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;