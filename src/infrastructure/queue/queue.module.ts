import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import redisConfig from '@/core/config/redis.config';
import { ConfigType } from '@nestjs/config';
import { EmailQueueModule } from './email/email-queue.module';
import { SmsQueueModule } from './sms/sms-queue.module';
import { bullRedisOptions } from '@/infrastructure/cache/redis.config';
import { ResourceCleanupQueueModule } from './resource-cleanup/resource-cleanup-queue.module';
import { DataSyncModule } from './data-sync/data-sync.module';
import { PlanProvisioningQueueModule } from './plan-provisioning/plan-provisioning-queue.module';
import { StripeWebhookQueueModule } from './stripe-webhook/stripe-webhook-queue.module';
import { ConnectWebhookQueueModule } from './connect-webhook/connect-webhook-queue.module';
import { NotificationsQueueModule } from './notifications/notifications-queue.module';
import { SearchQueueModule } from './search/search-queue.module';

@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [redisConfig.KEY],
      useFactory: (configuration: ConfigType<typeof redisConfig>) => ({
        connection: {
          url: configuration.url,
          connectTimeout: 10000,
          keepAlive: 30000,
          maxRetriesPerRequest: null,
          enableReadyCheck: false,
          enableOfflineQueue: true,
          attempts: 4,
          backoff: { type: 'exponential', delay: 3000 },
          removeOnComplete: { count: 100 },
          removeOnFail: { count: 500 },
        },
        ...bullRedisOptions,
      }),
    }),
    EmailQueueModule,
    SmsQueueModule,
    ResourceCleanupQueueModule,
    DataSyncModule,
    PlanProvisioningQueueModule,
    StripeWebhookQueueModule,
    ConnectWebhookQueueModule,
    NotificationsQueueModule,
    SearchQueueModule,
  ],
  exports: [
    EmailQueueModule,
    SmsQueueModule,
    ResourceCleanupQueueModule,
    DataSyncModule,
    PlanProvisioningQueueModule,
    StripeWebhookQueueModule,
    ConnectWebhookQueueModule,
    NotificationsQueueModule,
    SearchQueueModule,
  ],
})
export class QueueModule {}
