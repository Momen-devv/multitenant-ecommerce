import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { randomUUID } from 'node:crypto';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import { JobNames, QueueNames, type SearchJobName } from '../queue.constants';
import { ProductSearchIndexer } from './product-search.indexer';
import type { ProductSearchJobData } from './search-queue.service';

type SearchJob = Job<ProductSearchJobData, void, SearchJobName>;

@Processor(QueueNames.SEARCH)
export class SearchQueueProcessor extends WorkerHost {
  constructor(
    private readonly indexer: ProductSearchIndexer,
    private readonly logger: LoggerService,
  ) {
    super();
  }

  async process(job: SearchJob): Promise<void> {
    switch (job.name) {
      case JobNames.SEARCH.SYNC_PRODUCT:
        if (!job.data.productId) throw new Error('Missing Product ID');
        await this.indexer.sync(job.data.productId);
        return;
      case JobNames.SEARCH.REBUILD_PRODUCTS:
        await this.indexer.rebuild(`public_products_staging_${randomUUID()}`);
        return;
      default:
        throw new Error(`Unknown search job: ${String(job.name)}`);
    }
  }

  @OnWorkerEvent('failed')
  onFailed(job: SearchJob | undefined, error: Error): void {
    this.logger.error(
      `Search job ${job?.id ?? 'unknown'} failed: ${error.message}`,
      error.stack,
      SearchQueueProcessor.name,
    );
  }
}
