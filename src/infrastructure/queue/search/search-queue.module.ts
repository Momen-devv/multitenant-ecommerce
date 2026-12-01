import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { SearchModule } from '@/infrastructure/search/search.module';
import { QueueNames } from '../queue.constants';
import { SearchQueueProcessor } from './search-queue.processor';
import { SearchQueueService } from './search-queue.service';

@Module({
  imports: [
    BullModule.registerQueue({ name: QueueNames.SEARCH }),
    SearchModule,
  ],
  providers: [SearchQueueService, SearchQueueProcessor],
  exports: [SearchQueueService],
})
export class SearchQueueModule {}
