import { MailDeliveryError } from '@/common/errors/mail-delivery.error';
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { appConfig } from '@/core/config';
import { Environment } from '@/common/enums';
import { OrderEmailDeliveryRepository } from '@/modules/orders/repos/order-email-delivery.repository';
import { OrderEmailType } from '@/modules/orders/domain/order-email-intent';
import {
  JobNames,
  QueueNames,
  type EmailJobName,
} from '@/infrastructure/queue/queue.constants';
import { MailService } from '@/common/abstracts';
import { LoggerService } from '../../logger/logger.service';
import { NotificationEmailDeliveryService } from '@/modules/notifications/services/notification-email-delivery.service';

import {
  resetPasswordTemplate,
  accountDeactivatedTemplate,
  accountReactivationTemplate,
  renderOrderEmail,
  invitationEmailTemplate,
} from '@/infrastructure/mail/templates';
import { verificationEmailTemplate } from '@/infrastructure/mail/templates';

type EmailJobData = {
  to?: string;
  subject?: string;
  name?: string;
  organizationName?: string;
  inviterName?: string;
  role?: string;
  url?: string;
  inviteLink?: string;
  rejectLink?: string;
  token?: string;
  deliveryId?: string;
};

const orderEmailTypeByJob = {
  [JobNames.EMAIL.ORDER_PLACED]: OrderEmailType.Placed,
  [JobNames.EMAIL.ORDER_SHIPPED]: OrderEmailType.Shipped,
  [JobNames.EMAIL.ORDER_DELIVERED]: OrderEmailType.Delivered,
  [JobNames.EMAIL.ORDER_CANCELLED]: OrderEmailType.Cancelled,
  [JobNames.EMAIL.ORDER_REFUNDED]: OrderEmailType.Refunded,
} satisfies Record<Extract<EmailJobName, `order-${string}`>, OrderEmailType>;

@Processor(QueueNames.EMAIL)
export class EmailQueueProcessor extends WorkerHost {
  constructor(
    private readonly mailService: MailService,
    private readonly logger: LoggerService,
    private readonly deliveries: OrderEmailDeliveryRepository,
    private readonly notificationDelivery: NotificationEmailDeliveryService,
    @Inject(appConfig.KEY)
    private readonly app: ConfigType<typeof appConfig>,
  ) {
    super();
  }

  async process(job: Job<EmailJobData, unknown, EmailJobName>) {
    if (process.env.NODE_ENV === Environment.Benchmark) {
      this.logger.log(
        `Benchmark email skipped. Job ID: ${job.id} Name: ${job.name}`,
        EmailQueueProcessor.name,
        { to: job.data.to, deliveryId: job.data.deliveryId },
      );
      return;
    }

    switch (job.name) {
      case JobNames.EMAIL.NOTIFICATION:
        await this.notificationDelivery.send(this.requireDeliveryId(job.data));
        break;
      case JobNames.EMAIL.WELCOME:
        // Retired legacy jobs cannot bypass verified durable welcome delivery.
        break;

      case JobNames.EMAIL.RESET_PASSWORD:
        await this.mailService.sendEmail(
          job.data.to!,
          'Reset Password',
          resetPasswordTemplate(job.data.url!),
        );
        break;

      case JobNames.EMAIL.VERIFICATION:
        await this.mailService.sendEmail(
          job.data.to!,
          'Verify your email',
          verificationEmailTemplate(job.data.url!),
        );
        break;

      case JobNames.EMAIL.INVITATION:
        await this.mailService.sendEmail(
          job.data.to!,
          'You have been invited',
          invitationEmailTemplate(
            job.data.organizationName!,
            job.data.inviterName!,
            job.data.role!,
            job.data.inviteLink!,
            job.data.rejectLink!,
          ),
        );
        break;

      case JobNames.EMAIL.ACCOUNT_DEACTIVATED:
        await this.mailService.sendEmail(
          job.data.to!,
          'Account Deactivated',
          accountDeactivatedTemplate(),
        );
        break;

      case JobNames.EMAIL.ACCOUNT_REACTIVATION:
        await this.mailService.sendEmail(
          job.data.to!,
          'Account Reactivation',
          accountReactivationTemplate(job.data.url!),
        );
        break;

      case JobNames.EMAIL.ORDER_PLACED:
      case JobNames.EMAIL.ORDER_SHIPPED:
      case JobNames.EMAIL.ORDER_DELIVERED:
      case JobNames.EMAIL.ORDER_CANCELLED:
      case JobNames.EMAIL.ORDER_REFUNDED:
        await this.sendOrderEmail(
          this.requireDeliveryId(job.data),
          orderEmailTypeByJob[job.name],
        );
        break;

      // Any other email-related jobs can be handled here

      default: {
        const _exhaustiveCheck: never = job.name;
        this.logger.warn(
          `No handler for job name: ${String(_exhaustiveCheck)}`,
        );
        break;
      }
    }
  }

  private requireDeliveryId(data: EmailJobData): string {
    if (!data.deliveryId)
      throw new Error('Order email job is missing its delivery ID.');
    return data.deliveryId;
  }

  private async sendOrderEmail(
    deliveryId: string,
    type: OrderEmailType,
  ): Promise<void> {
    const claimed = await this.deliveries.claimForSend(deliveryId, type);
    if (!claimed) return;

    try {
      if (claimed.delivery.payload.type !== type)
        throw new Error(
          'Order email delivery type does not match its payload.',
        );
      const orderDetailUrl = new URL(
        `/api/v1/users/me/orders/${encodeURIComponent(claimed.delivery.payload.orderId)}`,
        this.app.baseUrl,
      ).toString();
      const email = renderOrderEmail(claimed.delivery.payload, orderDetailUrl);
      const sent = await this.mailService.sendEmail(
        claimed.delivery.recipientEmail,
        email.subject,
        email.html,
        { idempotencyKey: claimed.delivery.providerIdempotencyKey },
      );
      await this.deliveries.markSent(
        claimed.delivery.id,
        claimed.leaseToken,
        sent.providerMessageId,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      try {
        await this.deliveries.rescheduleAfterFailure(
          claimed.delivery.id,
          claimed.leaseToken,
          message,
          error instanceof MailDeliveryError && error.permanent,
        );
      } catch (persistenceError) {
        this.logger.error(
          `Could not persist order email failure for ${deliveryId}`,
          persistenceError instanceof Error
            ? persistenceError.stack
            : String(persistenceError),
          EmailQueueProcessor.name,
        );
        throw persistenceError;
      }
      this.logger.error(
        `Order email delivery failed for ${deliveryId}`,
        error instanceof Error ? error.stack : String(error),
        EmailQueueProcessor.name,
      );
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job<EmailJobData, unknown, EmailJobName>) {
    this.logger.log(
      `Email worker finished processing job ${job.id} (${job.name}).`,
      EmailQueueProcessor.name,
      { deliveryId: job.data.deliveryId },
    );
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job<EmailJobData, unknown, EmailJobName>, error: Error) {
    this.logger.error(
      `Email worker job ${job.id} (${job.name}) failed. Error: ${error.message}`,
      error.stack,
      EmailQueueProcessor.name,
    );
  }
}
