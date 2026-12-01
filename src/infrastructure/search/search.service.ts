import { Inject, Injectable } from '@nestjs/common';
import { Meilisearch } from 'meilisearch';
import { SEARCH_CLIENT } from './search.constants';

@Injectable()
export class SearchService {
  constructor(@Inject(SEARCH_CLIENT) private readonly client: Meilisearch) {}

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
