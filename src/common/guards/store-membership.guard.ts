import {
  ForbiddenException,
  Inject,
  Injectable,
  HttpStatus,
  NotFoundException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { and, eq } from 'drizzle-orm';
import type { CurrentUser } from '@/modules/auth/types/auth.types';
import { OrganizationRole } from '@/common/enums';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import { CodedHttpError } from '@/common/errors';
import * as schema from '@/infrastructure/database/schema/schema';
import { member, store } from '@/infrastructure/database/schema/schema';
import type { ActiveStoreContext } from './active-store.guard';

export type StoreMembershipContext = {
  organizationId: string;
  storeId: string;
  storeName: string;
  currency: string;
  status: string;
  membershipRole: string;
};

export type StoreMembershipRequest = {
  session?: CurrentUser;
  headers?: { 'x-expected-store-id'?: string | string[] };
  activeStore?: ActiveStoreContext;
  storeMembership?: StoreMembershipContext;
};

@Injectable()
export class StoreMembershipGuard implements CanActivate {
  constructor(
    @Inject(DATABASE)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<StoreMembershipRequest>();
    const userId = request.session?.user.id;
    const organizationId = request.session?.session.activeOrganizationId;
    if (!userId || !organizationId) {
      throw new ForbiddenException('An active organization is required.');
    }

    const [result] = await this.db
      .select({
        organizationId: store.organizationId,
        storeId: store.id,
        storeName: store.name,
        currency: store.defaultCurrency,
        status: store.status,
        membershipRole: member.role,
      })
      .from(store)
      .innerJoin(
        member,
        and(
          eq(member.organizationId, store.organizationId),
          eq(member.userId, userId),
        ),
      )
      .where(eq(store.organizationId, organizationId))
      .limit(1);

    if (!result) {
      throw new NotFoundException(
        'Store not found for the active organization.',
      );
    }

    const expectedStoreId = request.headers?.['x-expected-store-id'];
    if (expectedStoreId !== undefined && expectedStoreId !== result.storeId) {
      throw new CodedHttpError(
        HttpStatus.CONFLICT,
        'ACTIVE_STORE_CHANGED',
        'The active Store changed. Open the Store again before continuing.',
      );
    }

    request.activeStore = {
      organizationId: result.organizationId,
      storeId: result.storeId,
      currency: result.currency,
      membershipRole: result.membershipRole as OrganizationRole,
    };
    request.storeMembership = result;
    return true;
  }
}
