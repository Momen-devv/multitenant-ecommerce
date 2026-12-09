ALTER TABLE "products" ADD COLUMN "gender_value_id" varchar(80);--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "age_group_value_id" varchar(80);--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_gender_value_id_catalog_values_id_fk" FOREIGN KEY ("gender_value_id") REFERENCES "public"."catalog_values"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_age_group_value_id_catalog_values_id_fk" FOREIGN KEY ("age_group_value_id") REFERENCES "public"."catalog_values"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
INSERT INTO catalog_options (id, name) VALUES
  ('marketplace-gender', 'Gender'),
  ('marketplace-age-group', 'Age group');
--> statement-breakpoint
INSERT INTO catalog_values (id, option_id, name) VALUES
  ('marketplace-gender-male', 'marketplace-gender', 'Male'),
  ('marketplace-gender-female', 'marketplace-gender', 'Female'),
  ('marketplace-gender-unisex', 'marketplace-gender', 'Unisex'),
  ('marketplace-age-group-adults', 'marketplace-age-group', 'Adults'),
  ('marketplace-age-group-kids', 'marketplace-age-group', 'Kids'),
  ('marketplace-age-group-babies', 'marketplace-age-group', 'Babies');
--> statement-breakpoint
WITH RECURSIVE apparel AS (
  SELECT id FROM catalog_categories WHERE id = 'shopify-aa'
  UNION ALL
  SELECT child.id FROM catalog_categories child JOIN apparel ON child.parent_id = apparel.id
)
INSERT INTO catalog_category_options (category_id, option_id)
SELECT apparel.id, option.id
FROM apparel
CROSS JOIN catalog_options option
WHERE option.id IN ('marketplace-gender', 'marketplace-age-group')
  AND NOT EXISTS (SELECT FROM catalog_categories child WHERE child.parent_id = apparel.id);
