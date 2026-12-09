import { Inject, Injectable } from '@nestjs/common';
import {
  and,
  asc,
  desc,
  eq,
  exists,
  inArray,
  isNull,
  notExists,
  or,
  sql,
} from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import {
  CategoryStatus,
  ProductStatus,
  ProductVariantStatus,
  StoreStatus,
} from '@/common/enums';
import { catalogCategories } from '@/infrastructure/database/schema/catalog.schema';
import { store } from '@/infrastructure/database/schema/app.schema';
import {
  categories,
  productCategories,
} from '@/infrastructure/database/schema/categories.schema';
import {
  productImages,
  productOptionValues,
  productVariantOptionValues,
  products,
  productVariants,
} from '@/infrastructure/database/schema/products.schema';
import type * as schema from '@/infrastructure/database/schema/schema';
import { sharedCategoryDescendants } from './shared-category-filter';

@Injectable()
export class MarketplaceRepository {
  constructor(
    @Inject(DATABASE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async listStores(offset: number, limit: number, featured = false) {
    const catalogImage = this.db
      .select({ url: productImages.publicUrl })
      .from(products)
      .innerJoin(productImages, eq(productImages.productId, products.id))
      .where(and(eq(products.storeId, store.id), this.publishedProduct()))
      .orderBy(
        desc(products.publishedAt),
        desc(products.id),
        asc(productImages.position),
        asc(productImages.id),
      )
      .limit(1);
    const category = this.db
      .select({ name: categories.name })
      .from(categories)
      .innerJoin(
        productCategories,
        eq(productCategories.categoryId, categories.id),
      )
      .innerJoin(products, eq(products.id, productCategories.productId))
      .where(
        and(
          eq(categories.storeId, store.id),
          eq(categories.status, CategoryStatus.PUBLISHED),
          this.publishedProduct(),
        ),
      )
      .orderBy(asc(categories.position), asc(categories.id))
      .limit(1);
    const sharedCategory = this.db
      .select({ name: catalogCategories.name })
      .from(products)
      .innerJoin(
        catalogCategories,
        eq(products.catalogCategoryId, catalogCategories.id),
      )
      .where(and(eq(products.storeId, store.id), this.publishedProduct()))
      .orderBy(desc(products.publishedAt), desc(products.id))
      .limit(1);
    const hasProducts = this.db
      .select({ id: products.id })
      .from(products)
      .where(and(eq(products.storeId, store.id), this.publishedProduct()));
    const imageUrl = sql<
      string | null
    >`coalesce((${catalogImage}), ${store.logo})`;
    const order = [desc(exists(hasProducts))];
    if (featured) order.push(desc(sql`${imageUrl} is not null`));

    return this.db
      .select({
        slug: store.slug,
        name: store.name,
        imageUrl,
        category: sql<
          string | null
        >`coalesce((${sharedCategory}), (${category}))`,
      })
      .from(store)
      .where(eq(store.status, StoreStatus.ACTIVE))
      .orderBy(...order, asc(store.name), asc(store.id))
      .offset(offset)
      .limit(limit);
  }

  listCategories() {
    return this.db
      .select({ slug: catalogCategories.slug, name: catalogCategories.name })
      .from(catalogCategories)
      .innerJoin(products, eq(products.catalogCategoryId, catalogCategories.id))
      .innerJoin(store, eq(store.id, products.storeId))
      .where(and(eq(store.status, StoreStatus.ACTIVE), this.publishedProduct()))
      .groupBy(
        catalogCategories.id,
        catalogCategories.slug,
        catalogCategories.name,
      )
      .orderBy(desc(sql`count(*)`), asc(catalogCategories.slug))
      .limit(4);
  }

  async listProductIds(
    offset: number,
    limit: number,
    category?: string,
    valueIds: string[] = [],
  ) {
    const catalogMatch = category
      ? inArray(products.catalogCategoryId, sharedCategoryDescendants(category))
      : undefined;

    const legacyCategoryMatch = category
      ? and(
          isNull(products.catalogCategoryId),
          notExists(
            this.db
              .select({ id: catalogCategories.id })
              .from(catalogCategories)
              .where(eq(catalogCategories.slug, category)),
          ),
          exists(
            this.db
              .select({ id: categories.id })
              .from(productCategories)
              .innerJoin(
                categories,
                eq(categories.id, productCategories.categoryId),
              )
              .where(
                and(
                  eq(productCategories.productId, products.id),
                  eq(categories.status, CategoryStatus.PUBLISHED),
                  eq(categories.slug, category),
                ),
              ),
          ),
        )
      : undefined;

    const matchingVariant = valueIds.length
      ? exists(
          this.db
            .select({ id: productVariants.id })
            .from(productVariants)
            .innerJoin(
              productVariantOptionValues,
              eq(productVariantOptionValues.variantId, productVariants.id),
            )
            .innerJoin(
              productOptionValues,
              eq(
                productOptionValues.id,
                productVariantOptionValues.optionValueId,
              ),
            )
            .where(
              and(
                eq(productVariants.productId, products.id),
                eq(productVariants.status, ProductVariantStatus.ACTIVE),
                inArray(productOptionValues.catalogValueId, valueIds),
              ),
            )
            .groupBy(productVariants.id)
            .having(
              sql`count(distinct ${productOptionValues.catalogValueId}) = ${valueIds.length}`,
            ),
        )
      : undefined;
    // Give each store's newest Product a turn before showing another from it.
    const storeRank = sql`row_number() over (
      partition by ${products.storeId}
      order by ${products.publishedAt} desc, ${products.id} desc
    )`;

    const rows = await this.db
      .select({ id: products.id })
      .from(products)
      .innerJoin(store, eq(store.id, products.storeId))
      .where(
        and(
          eq(store.status, StoreStatus.ACTIVE),
          this.publishedProduct(),
          or(catalogMatch, legacyCategoryMatch),
          matchingVariant,
        ),
      )
      .orderBy(
        ...(category ? [] : [asc(storeRank)]),
        desc(products.publishedAt),
        desc(products.id),
      )
      .offset(offset)
      .limit(limit);
    return rows.map(({ id }) => id);
  }

  private publishedProduct() {
    return and(
      eq(products.status, ProductStatus.PUBLISHED),
      exists(
        this.db
          .select({ id: productVariants.id })
          .from(productVariants)
          .where(
            and(
              eq(productVariants.productId, products.id),
              eq(productVariants.status, ProductVariantStatus.ACTIVE),
            ),
          ),
      ),
    );
  }
}
