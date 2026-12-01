import { Inject, Injectable } from '@nestjs/common';
import { Meilisearch, type EnqueuedTask } from 'meilisearch';
import { SEARCH_CLIENT } from './search.constants';

export const PRODUCT_SEARCH_WINDOW = 1000;
const indexName = 'public_products';

export type ProductSearchDocument = {
  id: string;
  storeId: string;
  name: string;
  description: string | null;
};

@Injectable()
export class ProductSearchIndex {
  private ready?: Promise<void>;

  constructor(@Inject(SEARCH_CLIENT) private readonly client: Meilisearch) {}

  async findIds(
    query: string,
    offset: number,
    limit: number,
    storeId?: string,
  ) {
    await this.ensureIndex();
    const { hits } = await this.client
      .index<ProductSearchDocument>(indexName)
      .search(query, {
        offset,
        limit,
        attributesToRetrieve: ['id'],
        filter: storeId ? `storeId = "${storeId}"` : undefined,
      });
    return hits.map(({ id }) => id);
  }

  async sync(
    productId: string,
    document?: ProductSearchDocument,
  ): Promise<void> {
    await this.ensureIndex();
    const index = this.client.index<ProductSearchDocument>(indexName);
    if (document) {
      await this.writeDocuments(indexName, [document]);
    } else {
      await this.wait(await index.deleteDocument(productId));
    }
  }

  async rebuild(
    stagingName: string,
    batches: AsyncIterable<ProductSearchDocument[]>,
  ): Promise<void> {
    await this.ensureIndex();
    try {
      await this.configure(stagingName);
      for await (const batch of batches) {
        await this.writeDocuments(stagingName, batch);
      }
      await this.wait(
        await this.client.httpRequest.post<EnqueuedTask>({
          path: 'swap-indexes',
          // Meilisearch 1.11 accepts index names only.
          body: [{ indexes: [indexName, stagingName] }],
        }),
      );
    } finally {
      await this.wait(await this.client.index(stagingName).delete());
    }
  }

  private ensureIndex(): Promise<void> {
    this.ready ??= this.configure(indexName).catch((error: unknown) => {
      this.ready = undefined;
      throw error;
    });
    return this.ready;
  }

  private async configure(name: string): Promise<void> {
    const index = this.client.index<ProductSearchDocument>(name);
    await this.wait(
      await index.updateSettings({
        searchableAttributes: ['name', 'description'],
        filterableAttributes: ['storeId'],
        pagination: { maxTotalHits: PRODUCT_SEARCH_WINDOW },
      }),
    );
  }

  private async writeDocuments(
    name: string,
    documents: ProductSearchDocument[],
  ): Promise<void> {
    const index = this.client.index<ProductSearchDocument>(name);
    await this.wait(await index.addDocuments(documents, { primaryKey: 'id' }));
  }

  private async wait(task: EnqueuedTask): Promise<void> {
    const result = await this.client.tasks.waitForTask(task, {
      timeout: 45_000,
    });
    if (result.status !== 'succeeded') {
      throw new Error(
        `Meilisearch task ${result.uid} ${result.status}: ${result.error?.message ?? 'No error detail'}`,
      );
    }
  }
}
