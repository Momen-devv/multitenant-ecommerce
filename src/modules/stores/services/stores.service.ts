import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { STORE_REPOSITORY, type IStoreRepository } from '../interfaces/repos';
import { CreateStoreDto, UpdateStoreDto } from '../dto';
import { StorageService } from '@/common/abstracts/storage.abstracts';
import { ImageProcessingService } from '@/common/services/Image-processing.service';
import { ResourceCleanupQueueService } from '@/infrastructure/queue/resource-cleanup/resource-cleanup-queue.service';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import { AuthService } from '@thallesp/nestjs-better-auth';
import { Auth } from '@/modules/auth/config/auth';
import { fromNodeHeaders } from 'better-auth/node';
import { randomUUID } from 'node:crypto';
import slugify from 'slugify';
import { SlugConflictError } from '@/common/errors/slug-conflict.error';
import { StoreLifecycleConflictError } from '@/common/errors/store-lifecycle-conflict.error';
import { Store } from '@/infrastructure/database/schema/schema.types';
import { DataSyncQueueService } from '@/infrastructure/queue/data-sync/data-sync-queue.service';
import { StoreLifecycleService } from './store-lifecycle.service';
import { USD_CURRENCY } from '@/common/commerce/currency';
import { StoreStatus } from '@/common/enums';

@Injectable()
export class StoresService {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: IStoreRepository,
    private readonly storage: StorageService,
    private readonly imageProcessingService: ImageProcessingService,
    private readonly resourceCleanupQueue: ResourceCleanupQueueService,
    private readonly dataSyncQueue: DataSyncQueueService,
    private readonly logger: LoggerService,
    private readonly authService: AuthService<Auth>,
    private readonly storeLifecycleService: StoreLifecycleService,
  ) {}
  async createStore(
    dto: CreateStoreDto,
    userId: string,
    headers: Record<string, string>,
  ) {
    const existingStore = await this.storeRepository.findByOwnerId(userId);
    if (existingStore) {
      throw new ConflictException('You already have a store');
    }

    const slug = this.generateSlug(dto.name, dto.slug);

    const slugExists = await this.storeRepository.findBySlug(slug);
    if (slugExists) {
      throw new ConflictException(this.buildSlugConflictMessage(dto));
    }

    const org = await this.authService.api.createOrganization({
      body: { name: dto.name, slug },
      headers: fromNodeHeaders(headers),
    });

    try {
      const newStore = await this.storeRepository.create({
        organizationId: org.id,
        ownerId: userId,
        name: dto.name,
        slug,
        description: dto.description,
        defaultCurrency: dto.currency ?? USD_CURRENCY,
      });

      this.logger.log('Store created', StoresService.name, {
        storeId: newStore.id,
        userId,
      });

      return newStore;
    } catch (err) {
      await this.deleteOrphanedOrg(org.id);

      if (err instanceof SlugConflictError) {
        throw new ConflictException(this.buildSlugConflictMessage(dto));
      }
      throw err;
    }
  }

  async getStore(userId: string) {
    const existingStore = await this.storeRepository.findByOwnerId(userId);
    if (!existingStore) {
      throw new NotFoundException('Store not found or you do not have store');
    }
    return existingStore;
  }

  async updateStore(
    dto: UpdateStoreDto,
    userId: string,
    headers: Record<string, string>,
  ) {
    const existingStore = await this.storeRepository.findByOwnerId(userId);
    if (!existingStore) {
      throw new NotFoundException('Store not found or you do not have a store');
    }
    if (existingStore.status !== StoreStatus.ACTIVE) {
      throw new ForbiddenException(
        'Store is not active and cannot be modified',
      );
    }

    const { name, description, aiCommentModerationEnabled } = dto;
    if (
      name === undefined &&
      description === undefined &&
      aiCommentModerationEnabled === undefined
    ) {
      throw new BadRequestException(
        'At least one field must be provided to update',
      );
    }

    let updated: Store;
    try {
      updated = await this.storeRepository.updateActiveStore(existingStore.id, {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(aiCommentModerationEnabled !== undefined && {
          aiCommentModerationEnabled,
        }),
      });
    } catch (error) {
      if (error instanceof StoreLifecycleConflictError) {
        throw new ForbiddenException(
          'Store is not active and cannot be modified',
        );
      }
      throw error;
    }

    this.logger.log('Store updated', StoresService.name, {
      storeId: existingStore.id,
      userId,
    });

    if (name !== undefined && name !== existingStore.name) {
      await this.syncOrganizationName(
        existingStore.organizationId,
        name,
        headers,
      );
    }

    return updated;
  }
  async closeStore(userId: string, reason: string) {
    const existingStore = await this.storeRepository.findByOwnerId(userId);
    if (!existingStore) {
      throw new NotFoundException('Store not found or you do not have a store');
    }
    if (existingStore.status !== StoreStatus.ACTIVE) {
      throw new ConflictException(
        'The Store is already closed or does not allow Store Closure.',
      );
    }

    const closedStore = await this.storeLifecycleService.closeStore(
      existingStore.id,
      userId,
      reason,
    );

    this.logger.log('Store closed', StoresService.name, {
      storeId: existingStore.id,
      userId,
    });

    return closedStore;
  }

  async uploadStoreLogo(logo: Express.Multer.File, userId: string) {
    const existingStore = await this.storeRepository.findByOwnerId(userId);
    if (!existingStore) {
      throw new NotFoundException('Store not found or you do not have a store');
    }

    if (existingStore.status !== StoreStatus.ACTIVE) {
      throw new ForbiddenException(
        'Store is not active and cannot be modified',
      );
    }

    const sanitizedImage =
      await this.imageProcessingService.validateAndSanitize(logo);
    const filePath = `store-logos/${randomUUID()}.${sanitizedImage.mimetype.split('/')[1]}`;

    const url = await this.storage.uploadFile(sanitizedImage, filePath);

    try {
      await this.storeRepository.updateActiveStore(existingStore.id, {
        logo: url,
        logoKey: filePath,
      });
    } catch (error) {
      this.logger.error(
        'Failed to update store logo',
        error,
        StoresService.name,
      );

      await this.resourceCleanupQueue
        .addDeleteOrphanedFileJob(filePath)
        .catch((enqueueError) =>
          this.logger.error(
            `Failed to enqueue orphaned file cleanup for "${filePath}"`,
            enqueueError,
            StoresService.name,
          ),
        );

      if (error instanceof StoreLifecycleConflictError) {
        throw new ForbiddenException(
          'Store is not active and cannot be modified',
        );
      }

      throw error;
    }

    if (existingStore.logoKey) {
      await this.resourceCleanupQueue
        .addDeleteOldFileJob(existingStore.logoKey)
        .catch((enqueueError) =>
          this.logger.error(
            `Failed to enqueue old logo cleanup for "${existingStore.logoKey}"`,
            enqueueError,
            StoresService.name,
          ),
        );
    }

    this.logger.log('Store logo updated', StoresService.name, {
      storeId: existingStore.id,
      userId,
    });
  }

  private generateSlug(name: string, providedSlug?: string): string {
    return slugify(providedSlug ?? name, {
      lower: true,
      strict: true,
      trim: true,
    });
  }
  private buildSlugConflictMessage(dto: CreateStoreDto): string {
    return dto.slug
      ? `The slug "${dto.slug}" is already taken. Please choose a different slug.`
      : `A store named "${dto.name}" already exists. Please choose a different name or a custom slug.`;
  }

  private async deleteOrphanedOrg(orgId: string): Promise<void> {
    await this.resourceCleanupQueue
      .addDeleteOrphanedOrgJob(orgId)
      .catch((enqueueError) =>
        this.logger.error(
          `Failed to enqueue orphaned organization cleanup for "${orgId}"`,
          enqueueError,
          StoresService.name,
        ),
      );
  }

  private async syncOrganizationName(
    organizationId: string,
    name: string,
    headers: Record<string, string>,
  ): Promise<void> {
    try {
      await this.authService.api.updateOrganization({
        body: { organizationId, data: { name } },
        headers: fromNodeHeaders(headers),
      });
    } catch (err) {
      this.logger.error(
        `Failed to sync organization name for org "${organizationId}"`,
        err,
        StoresService.name,
      );

      await this.dataSyncQueue
        .addSyncOrgNameJob(organizationId, name)
        .catch((enqueueError) =>
          this.logger.error(
            `Failed to enqueue org-name sync retry for "${organizationId}"`,
            enqueueError,
            StoresService.name,
          ),
        );
    }
  }
}
