import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JobNames, QueueNames } from '../queue.constants';

export type ProductSearchJobData =
  | { productId: string }
  | Record<string, never>;

export const searchJobOptions = {
  attempts: 4,
  backoff: { type: 'exponential' as const, delay: 3000 },
  removeOnComplete: { count: 100 },
  removeOnFail: { count: 500 },
};

@Injectable()
export class SearchQueueService {
  constructor(
    @InjectQueue(QueueNames.SEARCH) private readonly searchQueue: Queue,
  ) {}

  async syncProduct(productId: string, eventId: string): Promise<void> {
    await this.searchQueue.add(
      JobNames.SEARCH.SYNC_PRODUCT,
      { productId },
      { ...searchJobOptions, jobId: `product-search-${eventId}` },
    );
  }
}
