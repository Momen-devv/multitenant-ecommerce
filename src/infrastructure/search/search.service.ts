import { Inject, Injectable } from '@nestjs/common';
import { EnqueuedTask, Index, Meilisearch } from 'meilisearch';
import { SEARCH_CLIENT } from './search.constants';

@Injectable()
export class SearchService {
  constructor(@Inject(SEARCH_CLIENT) private readonly client: Meilisearch) {}

  getIndex<T extends Record<string, unknown>>(indexName: string): Index<T> {
    return this.client.index<T>(indexName);
  }

  async upsertDocuments<T extends Record<string, unknown>>(
    indexName: string,
    documents: T[],
  ): Promise<EnqueuedTask> {
    return this.client.index<T>(indexName).addDocuments(documents);
  }

  async deleteDocument(
    indexName: string,
    documentId: string,
  ): Promise<EnqueuedTask> {
    return this.client.index(indexName).deleteDocument(documentId);
  }

  /**
   * Health check for Meilisearch
   */
  async isHealthy(): Promise<boolean> {
    try {
      const health = await this.client.health();
      return health.status === 'available';
    } catch {
      return false;
    }
  }
}
