ALTER TABLE "product_images" DROP CONSTRAINT "id";
--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "id" PRIMARY KEY("url","product_id","caption");