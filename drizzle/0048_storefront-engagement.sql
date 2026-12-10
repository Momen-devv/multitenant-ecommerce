CREATE TABLE "product_favorites" (
	"user_id" text NOT NULL,
	"product_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "product_favorites_user_id_product_id_pk" PRIMARY KEY("user_id","product_id")
);
--> statement-breakpoint
CREATE TABLE "storefront_views" (
	"store_id" uuid NOT NULL,
	"product_id" uuid,
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	"first_viewed_at" timestamp with time zone NOT NULL,
	"last_viewed_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "product_favorites" ADD CONSTRAINT "product_favorites_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_favorites" ADD CONSTRAINT "product_favorites_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "storefront_views" ADD CONSTRAINT "storefront_views_store_id_store_id_fk" FOREIGN KEY ("store_id") REFERENCES "public"."store"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "storefront_views" ADD CONSTRAINT "storefront_views_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "storefront_views" ADD CONSTRAINT "storefront_views_store_product_fk" FOREIGN KEY ("store_id","product_id") REFERENCES "public"."products"("store_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_favorites_product_idx" ON "product_favorites" USING btree ("product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "storefront_views_store_day_uidx" ON "storefront_views" USING btree ("store_id","user_id","day") WHERE "storefront_views"."product_id" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "storefront_views_product_day_uidx" ON "storefront_views" USING btree ("store_id","product_id","user_id","day") WHERE "storefront_views"."product_id" is not null;--> statement-breakpoint
CREATE INDEX "storefront_views_store_last_view_idx" ON "storefront_views" USING btree ("store_id","last_viewed_at");--> statement-breakpoint
CREATE INDEX "storefront_views_user_idx" ON "storefront_views" USING btree ("user_id");