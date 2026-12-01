import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { SearchModule } from '@/infrastructure/search/search.module';
import { OutboxModule } from '@/infrastructure/outbox/outbox.module';
import { QueueNames } from '../queue.constants';
import { SearchQueueProcessor } from './search-queue.processor';
import { SearchQueueService } from './search-queue.service';
import { ProductSearchIndexer } from './product-search.indexer';
import { ProductSearchOutboxDispatcher } from './product-search-outbox.dispatcher';

@Module({
  imports: [
    BullModule.registerQueue({ name: QueueNames.SEARCH }),
    SearchModule,
    OutboxModule,
  ],
  providers: [
    SearchQueueService,
    SearchQueueProcessor,
    ProductSearchIndexer,
    ProductSearchOutboxDispatcher,
  ],
})
export class SearchQueueModule {}
