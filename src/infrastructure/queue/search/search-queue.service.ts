import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JobNames, QueueNames } from '../queue.constants';

export interface ProductSearchDocument {
  id: string;
  storeId: string;
  [key: string]: unknown;
}

export interface IndexProductJobData {
  indexName: string;
  document: ProductSearchDocument;
}

export interface DeleteProductJobData {
  indexName: string;
  productId: string;
}

@Injectable()
export class SearchQueueService {
  private readonly jobOptions = {
    attempts: 4,
    backoff: { type: 'exponential' as const, delay: 3000 },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 100 },
  };

  constructor(
    @InjectQueue(QueueNames.SEARCH) private readonly searchQueue: Queue,
  ) {}

  async addIndexProductJob(data: IndexProductJobData): Promise<void> {
    await this.searchQueue.add(
      JobNames.SEARCH.INDEX_PRODUCT,
      data,
      this.jobOptions,
    );
  }

  async addDeleteProductJob(data: DeleteProductJobData): Promise<void> {
    await this.searchQueue.add(
      JobNames.SEARCH.DELETE_PRODUCT,
      data,
      this.jobOptions,
    );
  }
}
