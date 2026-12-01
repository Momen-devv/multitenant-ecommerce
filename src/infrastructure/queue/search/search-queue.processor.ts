import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import { SearchService } from '@/infrastructure/search/search.service';
import { JobNames, QueueNames, type SearchJobName } from '../queue.constants';
import type {
  DeleteProductJobData,
  IndexProductJobData,
} from './search-queue.service';

type SearchJobData = IndexProductJobData | DeleteProductJobData;

@Processor(QueueNames.SEARCH)
export class SearchQueueProcessor extends WorkerHost {
  constructor(
    private readonly searchService: SearchService,
    private readonly logger: LoggerService,
  ) {
    super();
  }

  async process(
    job: Job<SearchJobData, unknown, SearchJobName>,
  ): Promise<void> {
    switch (job.name) {
      case JobNames.SEARCH.INDEX_PRODUCT: {
        const { indexName, document } = job.data as IndexProductJobData;
        await this.searchService.upsertDocuments(indexName, [document]);
        break;
      }

      case JobNames.SEARCH.DELETE_PRODUCT: {
        const { indexName, productId } = job.data as DeleteProductJobData;
        await this.searchService.deleteDocument(indexName, productId);
        break;
      }

      default: {
        const _exhaustiveCheck: never = job.name;
        this.logger.warn(
          `No handler for job name: ${String(_exhaustiveCheck)}`,
          SearchQueueProcessor.name,
        );
      }
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<SearchJobData, unknown, SearchJobName>): void {
    this.logger.log(
      `Search job completed. Job ID: ${job.id} Name: ${job.name}`,
      SearchQueueProcessor.name,
    );
  }

  @OnWorkerEvent('failed')
  onFailed(
    job: Job<SearchJobData, unknown, SearchJobName>,
    error: Error,
  ): void {
    this.logger.error(
      `Search job failed. Job ID: ${job.id} Name: ${job.name}. Error: ${error.message}`,
      error.stack,
      SearchQueueProcessor.name,
    );
  }
}
