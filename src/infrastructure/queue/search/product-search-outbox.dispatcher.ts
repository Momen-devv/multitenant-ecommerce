import { OutboxEventType } from '@/common/enums/outbox-event-type.enum';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import { OutboxRepository } from '@/infrastructure/outbox/outbox.repository';
import { Injectable } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { SearchQueueService } from './search-queue.service';

@Injectable()
export class ProductSearchOutboxDispatcher {
  private dispatching = false;

  constructor(
    private readonly outbox: OutboxRepository,
    private readonly queue: SearchQueueService,
    private readonly logger: LoggerService,
  ) {}

  @Interval('product-search-outbox', 5_000)
  async dispatchPending(): Promise<void> {
    if (this.dispatching) return;
    this.dispatching = true;
    try {
      const events = await this.outbox.claimDue(
        OutboxEventType.PRODUCT_SEARCH_SYNC,
        50,
        60_000,
      );
      for (const event of events) {
        try {
          await this.queue.syncProduct(event.aggregateId, event.id);
          await this.outbox.markPublished(event.id);
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);
          await this.outbox.rescheduleAfterFailure(
            event.id,
            message,
            Math.min(5_000 * 2 ** event.attempts, 300_000),
            10,
          );
          this.logger.error(
            `Could not enqueue product search event ${event.id}`,
            error,
            ProductSearchOutboxDispatcher.name,
          );
        }
      }
    } catch (error) {
      this.logger.error(
        'Product search outbox dispatch failed',
        error,
        ProductSearchOutboxDispatcher.name,
      );
    } finally {
      this.dispatching = false;
    }
  }
}
