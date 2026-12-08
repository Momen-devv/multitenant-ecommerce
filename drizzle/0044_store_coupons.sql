CREATE TYPE "public"."coupon_discount_type" AS ENUM('percentage', 'fixed');--> statement-breakpoint
CREATE TABLE "store_coupons" (
	"id" uuid PRIMARY KEY NOT NULL,
	"store_id" uuid NOT NULL,
	"code" varchar(32) NOT NULL,
	"discount_type" "coupon_discount_type" NOT NULL,
	"discount_value" integer NOT NULL,
	"minimum_subtotal" integer DEFAULT 0 NOT NULL,
	"usage_limit" integer,
	"expires_at" timestamp with time zone,
	"deactivated_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "store_coupons_store_code_uidx" UNIQUE("store_id","code"),
	CONSTRAINT "store_coupons_store_id_uidx" UNIQUE("store_id","id"),
	CONSTRAINT "store_coupons_code_check" CHECK ("store_coupons"."code" ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'),
	CONSTRAINT "store_coupons_discount_check" CHECK (("store_coupons"."discount_type" = 'percentage' AND "store_coupons"."discount_value" BETWEEN 1 AND 100)
          OR ("store_coupons"."discount_type" = 'fixed' AND "store_coupons"."discount_value" BETWEEN 1 AND 99999999)),
	CONSTRAINT "store_coupons_limits_check" CHECK ("store_coupons"."minimum_subtotal" BETWEEN 0 AND 99999999 AND "store_coupons"."usage_limit" BETWEEN 1 AND 1000000)
);
--> statement-breakpoint
ALTER TABLE "orders" DROP CONSTRAINT "orders_amounts_check";--> statement-breakpoint
ALTER TABLE "checkout_attempts" ADD COLUMN "coupon_id" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "coupon_code" varchar(32);--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "discount_amount" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "store_coupons" ADD CONSTRAINT "store_coupons_store_id_store_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."store"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "checkout_attempts" ADD CONSTRAINT "checkout_attempts_store_coupon_fk" FOREIGN KEY ("store_id","coupon_id") REFERENCES "public"."store_coupons"("store_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "checkout_attempts_coupon_status_idx" ON "checkout_attempts" USING btree ("coupon_id","status") WHERE "checkout_attempts"."coupon_id" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_coupon_discount_check" CHECK ((
        ("orders"."coupon_code" IS NULL AND "orders"."discount_amount" = 0)
        OR ("orders"."coupon_code" IS NOT NULL AND "orders"."discount_amount" BETWEEN 1 AND "orders"."subtotal")
      ));--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_amounts_check" CHECK ("orders"."subtotal" >= 0 AND "orders"."shipping_fee" >= 0 AND "orders"."total" = "orders"."subtotal" - "orders"."discount_amount" + "orders"."shipping_fee" AND "orders"."refunded_amount" >= 0);