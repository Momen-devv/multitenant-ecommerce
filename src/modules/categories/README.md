# Categories

Categories serves legacy Store categories and their existing product memberships.

Store owners can read legacy categories through `GET /api/v1/categories` and `GET /api/v1/categories/:categoryId`. Public routes use `/api/v1/stores/:storeSlug/categories`, `/:categorySlug`, and `/:categorySlug/products`. New product classifications use the [shared marketplace catalog](../products/README.md#shared-marketplace-catalog).

## Implementation and consistency

`CategoriesService` and its repository handle management; `PublicCategoriesService` and its repository handle storefront visibility. `queries/` defines owner/public list contracts. [CategoryMembershipReader](repos/category-membership.reader.ts) loads legacy category memberships for product reads.

Lifecycle, version, and reorder conflicts have dedicated shared errors. Keep concurrency checks when changing ordering or publication state. Product-category assignment mutations belong to [Products](../products/README.md).

[Public category caching](cache/public-categories.cache.ts) shares catalog invalidation concerns with Products. A category change can affect product browsing as well as category lists; review the [catalog invalidator](../products/cache/catalog-cache.invalidator.ts) when adding a mutation.
