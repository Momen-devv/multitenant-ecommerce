import { Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, exists, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import {
  CategoryStatus,
  ProductStatus,
  ProductVariantStatus,
  StoreStatus,
} from '@/common/enums';
import { store } from '@/infrastructure/database/schema/app.schema';
import {
  categories,
  productCategories,
} from '@/infrastructure/database/schema/categories.schema';
import {
  productImages,
  products,
  productVariants,
} from '@/infrastructure/database/schema/products.schema';
import type * as schema from '@/infrastructure/database/schema/schema';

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
        category: sql<string | null>`(${category})`,
      })
      .from(store)
      .where(eq(store.status, StoreStatus.ACTIVE))
      .orderBy(...order, asc(store.name), asc(store.id))
      .offset(offset)
      .limit(limit);
  }

  listCategories() {
    return this.db
      .select({
        slug: categories.slug,
        name: sql<string>`min(${categories.name})`,
      })
      .from(categories)
      .innerJoin(store, eq(store.id, categories.storeId))
      .innerJoin(
        productCategories,
        eq(productCategories.categoryId, categories.id),
      )
      .innerJoin(products, eq(products.id, productCategories.productId))
      .where(
        and(
          eq(store.status, StoreStatus.ACTIVE),
          eq(categories.status, CategoryStatus.PUBLISHED),
          this.publishedProduct(),
        ),
      )
      .groupBy(categories.slug)
      .orderBy(desc(sql`count(*)`), asc(categories.slug))
      .limit(4);
  }

  async listProductIds(offset: number, limit: number, category?: string) {
    const categoryMatch = this.db
      .select({ id: categories.id })
      .from(productCategories)
      .innerJoin(categories, eq(categories.id, productCategories.categoryId))
      .where(
        and(
          eq(productCategories.productId, products.id),
          eq(categories.status, CategoryStatus.PUBLISHED),
          category ? eq(categories.slug, category) : undefined,
        ),
      );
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
          category ? exists(categoryMatch) : undefined,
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
