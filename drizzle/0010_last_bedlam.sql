ALTER TABLE "notifications" DROP CONSTRAINT "notifications_sender_users_id_fk";
--> statement-breakpoint
ALTER TABLE "notifications" DROP COLUMN "sender_type";--> statement-breakpoint
ALTER TABLE "notifications" DROP COLUMN "sender";