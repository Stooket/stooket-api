ALTER TABLE "orders" DROP CONSTRAINT "orders_seller_users_username_fk";
--> statement-breakpoint
ALTER TABLE "orders" DROP CONSTRAINT "orders_buyer_users_username_fk";
--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "seller" TYPE uuid USING seller::uuid;--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "buyer" TYPE uuid USING buyer::uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_seller_users_id_fk" FOREIGN KEY ("seller") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_buyer_users_id_fk" FOREIGN KEY ("buyer") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE cascade;