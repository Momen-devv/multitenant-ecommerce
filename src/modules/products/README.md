# Products

Products owns Store product management, variants, option graphs, inventory, image galleries, category assignments, and public storefront product reads.

## API surfaces

Staff management uses `/api/v1/products`, with nested `/:productId/variants`, `/options`, and `/images`. The `setup` route creates a product setup through the dedicated workflow. Public browsing uses `/api/v1/stores/:storeSlug/products` and `/:slug`.

Management controllers use the active Store guard and operation-specific permissions. Public controllers permit anonymous access; visibility filtering belongs in the public service and repository.

## Public product search

Use `GET /api/v1/stores/:storeSlug/search/products?q=linen+shirt` for a single active Store and `GET /api/v1/marketplace/products/search?q=linen+shirt` for all active Stores. Both return relevance-ranked product cards with Store names and slugs. Pass `limit` (1–50, defaults to 20) and use the response's `nextOffset` to continue. PostgreSQL rechecks visibility, so a page may have fewer cards than requested while the index catches up.

Apply the SQL migrations with `npm run db:migrate`. The Product and Store triggers record search changes in the same transaction as the catalog write. The scheduler dispatches those events to BullMQ and the search worker reads the current catalog before indexing. Drafts stay out of search. Publishing indexes a product, while unpublishing, archiving, or deleting it removes it.

After building the app, run `npm run search:rebuild` in the scheduler's environment to backfill existing products on first deployment or to repair the index later. It queues a rebuild from PostgreSQL, then atomically swaps the populated index into place. Check the BullMQ `search` queue for the printed job ID and its final status.

## Catalog invariants

[Catalog limits](domain/product-catalog-limits.ts) allow up to 20 categories per product, 3 options, 10 values per option, and 30 active variants. Subscription product limits are enforced separately. [Variant catalog helpers](domain/variant-catalog.ts) maintain the option/variant model.

Product, variant, option, and gallery writes have separate repository responsibilities. Preserve version and lifecycle checks when updating them. Inventory belongs to variants, which are also the items referenced by [Carts](../carts/README.md) and reserved by [Orders](../orders/README.md).

Public query allowlists live in [public-product.query.ts](queries/public-product.query.ts). [Public cache policy](cache/public-products.cache.ts) and [catalog invalidation](cache/catalog-cache.invalidator.ts) must stay consistent with mutations affecting product or category visibility. See [query conventions](../../common/api-query/README.md).

Image upload and cleanup use [storage infrastructure](../../infrastructure/storage/README.md). Keep gallery ordering and database changes coordinated with object cleanup rather than treating file deletion as a database-only operation.
