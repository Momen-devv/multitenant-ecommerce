import { DATABASE } from '@/common/constants/injection-tokens.constants';
import { ProductStatus, StoreStatus } from '@/common/enums';
import { store } from '@/infrastructure/database/schema/app.schema';
import { products } from '@/infrastructure/database/schema/products.schema';
import * as schema from '@/infrastructure/database/schema/schema';
import { ProductSearchIndex } from '@/infrastructure/search/product-search.index';
import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, gt, sql, type SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';

const catalogLock = 274508;
const productLock = 274509;
const batchSize = 250;

@Injectable()
export class ProductSearchIndexer {
  constructor(
    @Inject(DATABASE) private readonly db: NodePgDatabase<typeof schema>,
    private readonly index: ProductSearchIndex,
  ) {}

  async sync(productId: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.execute(
        sql`select pg_advisory_xact_lock_shared(${catalogLock}, 0)`,
      );
      await tx.execute(
        sql`select pg_advisory_xact_lock(${productLock}, hashtext(${productId}))`,
      );
      const [document] = await this.publishedDocuments(
        tx,
        eq(products.id, productId),
      ).limit(1);
      await this.index.sync(productId, document);
    });
  }

  async rebuild(stagingName: string): Promise<void> {
    await this.db.transaction(async (tx) => {
      // Sync jobs reread Postgres after the swap, including changes made during the scan.
      await tx.execute(sql`select pg_advisory_xact_lock(${catalogLock}, 0)`);
      await this.index.rebuild(stagingName, this.batches(tx));
    });
  }

  private async *batches(tx: NodePgDatabase<typeof schema>) {
    let afterId: string | undefined;
    for (;;) {
      const batch = await this.publishedDocuments(
        tx,
        afterId ? gt(products.id, afterId) : undefined,
      )
        .orderBy(asc(products.id))
        .limit(batchSize);
      if (!batch.length) return;
      yield batch;
      afterId = batch[batch.length - 1].id;
    }
  }

  private publishedDocuments(
    tx: NodePgDatabase<typeof schema>,
    condition?: SQL,
  ) {
    return tx
      .select({
        id: products.id,
        storeId: products.storeId,
        name: products.name,
        description: products.description,
      })
      .from(products)
      .innerJoin(store, eq(store.id, products.storeId))
      .where(
        and(
          eq(store.status, StoreStatus.ACTIVE),
          eq(products.status, ProductStatus.PUBLISHED),
          condition,
        ),
      );
  }
}
