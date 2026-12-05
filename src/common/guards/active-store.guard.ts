import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { CurrentUser } from '@/modules/auth/types/auth.types';
import { StoreStatus } from '@/common/enums';
import { OrganizationRole } from '@/common/enums';
import {
  STORE_REPOSITORY,
  type IStoreRepository,
} from '@/modules/stores/interfaces/repos';

export type ActiveStoreContext = {
  organizationId: string;
  storeId: string;
  currency: string;
  membershipRole?: OrganizationRole;
};

export type ActiveStoreRequest = {
  session?: CurrentUser;
  activeStore?: ActiveStoreContext;
  headers?: { 'x-expected-store-id'?: string | string[] };
};

@Injectable()
export class ActiveStoreGuard implements CanActivate {
  constructor(
    @Inject(STORE_REPOSITORY)
    private readonly storeRepository: IStoreRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ActiveStoreRequest>();
    const organizationId = request.session?.session.activeOrganizationId;

    if (!organizationId) {
      throw new ForbiddenException('An active organization is required.');
    }

    const store =
      await this.storeRepository.findStoreIdByOrganizationId(organizationId);

    if (!store) {
      throw new NotFoundException(
        'Store not found for the active organization.',
      );
    }

    const expectedStoreId = request.headers?.['x-expected-store-id'];
    if (expectedStoreId !== undefined && expectedStoreId !== store.id) {
      throw new ConflictException(
        'The active Store changed. Open the Store again before continuing.',
      );
    }

    if (store.status !== StoreStatus.ACTIVE) {
      throw new ForbiddenException(
        'The active store is closed or suspended. Reactivate it before continuing.',
      );
    }

    request.activeStore = {
      organizationId,
      storeId: store.id,
      currency: store.defaultCurrency,
    };
    return true;
  }
}
