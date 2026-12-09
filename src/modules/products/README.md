# Products

Products owns Store product management, variants, option graphs, inventory, image galleries, category assignments, and public storefront product reads.

## API surfaces

Staff management uses `/api/v1/products`, with nested `/:productId/variants`, `/options`, and `/images`. The `setup` route creates a product setup through the dedicated workflow. Public browsing uses `/api/v1/stores/:storeSlug/products` and `/:slug`.

Management controllers use the active Store guard and operation-specific permissions. Public controllers permit anonymous access; visibility filtering belongs in the public service and repository.

## Public product search

Use `GET /api/v1/stores/:storeSlug/search/products?q=linen+shirt` for a single active Store and `GET /api/v1/marketplace/products/search?q=linen+shirt` for all active Stores. Both default to relevance-ranked product cards with Store names and slugs. Pass `limit` (1–50, defaults to 20) and use the response's `nextOffset` to continue. PostgreSQL rechecks visibility, so a page may have fewer cards than requested while the index catches up.

Marketplace search returns `total` and the category and option choices found in the keyword results. It accepts a shared category slug in `category`, comma-separated shared value IDs in `values`, USD cents in `minPrice` and `maxPrice`, `inStock=true`, and `sort=relevance|price-asc|price-desc`. Values within an option are alternatives. Selected variant options, price bounds, and stock must match the same active variant. Gender and age group match the product and combine with the variant filters. Non-USD legacy listings are excluded from USD price ranges and appear below USD listings when sorting by price. Filters and sorting apply before pagination within Meilisearch's 1,000-result window.

Apply the SQL migrations with `npm run db:migrate`. The Product and Store triggers record search changes in the same transaction as the catalog write. The scheduler dispatches those events to BullMQ and the search worker reads the current catalog before indexing. Drafts stay out of search. Publishing indexes a product, while unpublishing, archiving, or deleting it removes it.

After building the app, run `npm run search:rebuild` in the scheduler's environment to backfill existing products on first deployment or to repair the index later. It queues a rebuild from PostgreSQL, then atomically swaps the populated index into place. Check the BullMQ `search` queue for the printed job ID and its final status.

## Shared marketplace catalog

Migration `0045_shared_catalog` seeds 17 selectable categories and their ancestors, with approved variant options and values from Shopify Standard Product Taxonomy v2026-08. Platform super-admins maintain the shared catalog in `/admin/catalog`. Store owners select a leaf category and choose its approved options and values in the product editor.

Migration `0046_product_audience` adds the optional shared Gender and Age group fields to the seeded apparel categories. Owners can choose these fields when creating a product or saving its category. Existing products acquire audience values when an owner sets them.

Marketplace browsing accepts a shared category slug and up to three comma-separated catalog value IDs on `GET /api/v1/marketplace/products`. Parent category filters include descendants. Selected values must match the same active variant.

Existing listings keep their variant IDs and store category memberships. To include a legacy listing in shared category filters, select its shared category in the editor. For option filters, return the product to draft, link its existing options and values to catalog choices, and publish it again. The editor preserves its variant assignments. Renaming a catalog option or value changes its label in pickers and marketplace filters. Product and order records use the labels captured when their selections were written.

## Catalog invariants

[Catalog limits](domain/product-catalog-limits.ts) allow up to 3 options, 10 values per option, and 30 active variants. A product selects one shared category. Subscription product limits are enforced separately. [Variant catalog helpers](domain/variant-catalog.ts) maintain the option/variant model.

Product, variant, option, and gallery writes have separate repository responsibilities. Preserve version and lifecycle checks when updating them. Inventory belongs to variants, which are also the items referenced by [Carts](../carts/README.md) and reserved by [Orders](../orders/README.md).

Public query allowlists live in [public-product.query.ts](queries/public-product.query.ts). [Public cache policy](cache/public-products.cache.ts) and [catalog invalidation](cache/catalog-cache.invalidator.ts) must stay consistent with mutations affecting product or category visibility. See [query conventions](../../common/api-query/README.md).

Image upload and cleanup use [storage infrastructure](../../infrastructure/storage/README.md). Keep gallery ordering and database changes coordinated with object cleanup rather than treating file deletion as a database-only operation.
