import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { AuthService } from '@thallesp/nestjs-better-auth';
import { fromNodeHeaders } from 'better-auth/node';
import { isAPIError } from 'better-auth/api';
import { and, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import type { Auth } from '@/modules/auth/config/auth';
import type { CurrentUser } from '@/modules/auth/types/auth.types';
import type { StoreMembershipContext } from '@/common/guards/store-membership.guard';
import * as schema from '@/infrastructure/database/schema/schema';
import {
  member,
  organization,
  store,
} from '@/infrastructure/database/schema/schema';
import type {
  InviteStoreMemberDto,
  ListStoreMembersDto,
  UpdateStoreMemberRoleDto,
  SetActiveStoreOrganizationDto,
} from '../dto';

type NodeHeaders = Record<string, string>;

@Injectable()
export class StoreMembershipService {
  constructor(
    private readonly authService: AuthService<Auth>,
    @Inject(DATABASE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  getAccess(context: StoreMembershipContext) {
    return context;
  }

  listMyStores(userId: string) {
    return this.db
      .selectDistinct({
        organizationId: store.organizationId,
        storeId: store.id,
        storeName: store.name,
        currency: store.defaultCurrency,
        status: store.status,
        membershipRole: member.role,
        slug: store.slug,
      })
      .from(member)
      .innerJoin(store, eq(store.organizationId, member.organizationId))
      .where(eq(member.userId, userId))
      .orderBy(store.name, store.id);
  }

  async setActiveOrganization(
    dto: SetActiveStoreOrganizationDto,
    headers: NodeHeaders,
    session: CurrentUser,
  ) {
    let organizationId = dto.organizationId;
    if (organizationId !== null) {
      if (!organizationId && dto.organizationSlug) {
        const target = await this.db.query.organization.findFirst({
          columns: { id: true },
          where: eq(organization.slug, dto.organizationSlug),
        });
        if (!target) throw new BadRequestException('Organization not found.');
        organizationId = target.id;
      }
      organizationId ||= session.session.activeOrganizationId ?? undefined;

      if (organizationId) {
        // Better Auth clears the current selection when its membership check rejects a switch.
        const membership = await this.db.query.member.findFirst({
          columns: { id: true },
          where: and(
            eq(member.userId, session.user.id),
            eq(member.organizationId, organizationId),
          ),
        });
        if (!membership) {
          throw new ForbiddenException('You are not a member of this Store.');
        }
      }
    }

    return this.callAuth(() =>
      this.authService.api.setActiveOrganization({
        body: { organizationId },
        headers: fromNodeHeaders(headers),
        returnHeaders: true,
      }),
    );
  }

  async getFullOrganization(
    context: StoreMembershipContext,
    headers: NodeHeaders,
  ) {
    return this.callAuth(() =>
      this.authService.api.getFullOrganization({
        query: {
          organizationId: context.organizationId,
          membersLimit: 100,
        },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async listMembers(
    context: StoreMembershipContext,
    query: ListStoreMembersDto,
    headers: NodeHeaders,
  ) {
    return this.callAuth(() =>
      this.authService.api.listMembers({
        query: {
          organizationId: context.organizationId,
          limit: query.limit,
          offset: query.offset,
        },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async listInvitations(context: StoreMembershipContext, headers: NodeHeaders) {
    return this.callAuth(() =>
      this.authService.api.listInvitations({
        query: { organizationId: context.organizationId },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async listUserInvitations(headers: NodeHeaders) {
    return this.callAuth(() =>
      this.authService.api.listUserInvitations({
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async getInvitation(invitationId: string, headers: NodeHeaders) {
    return this.callAuth(() =>
      this.authService.api.getInvitation({
        query: { id: invitationId },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async acceptInvitation(invitationId: string, headers: NodeHeaders) {
    return this.callAuth(() =>
      this.authService.api.acceptInvitation({
        body: { invitationId },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async rejectInvitation(invitationId: string, headers: NodeHeaders) {
    return this.callAuth(() =>
      this.authService.api.rejectInvitation({
        body: { invitationId },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async inviteMember(
    context: StoreMembershipContext,
    dto: InviteStoreMemberDto,
    headers: NodeHeaders,
  ) {
    return this.callAuth(() =>
      this.authService.api.createInvitation({
        body: {
          email: dto.email,
          role: dto.role,
          organizationId: context.organizationId,
        },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async cancelInvitation(
    context: StoreMembershipContext,
    invitationId: string,
    headers: NodeHeaders,
  ) {
    return this.callAuth(() =>
      this.authService.api.cancelInvitation({
        body: { invitationId },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async updateMemberRole(
    context: StoreMembershipContext,
    memberId: string,
    dto: UpdateStoreMemberRoleDto,
    headers: NodeHeaders,
  ) {
    return this.callAuth(() =>
      this.authService.api.updateMemberRole({
        body: {
          memberId,
          role: dto.role,
          organizationId: context.organizationId,
        },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async removeMember(
    context: StoreMembershipContext,
    memberId: string,
    headers: NodeHeaders,
  ) {
    return this.callAuth(() =>
      this.authService.api.removeMember({
        body: {
          memberIdOrEmail: memberId,
          organizationId: context.organizationId,
        },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  async leave(context: StoreMembershipContext, headers: NodeHeaders) {
    return this.callAuth(() =>
      this.authService.api.leaveOrganization({
        body: { organizationId: context.organizationId },
        headers: fromNodeHeaders(headers),
      }),
    );
  }

  private async callAuth<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (isAPIError(error)) {
        throw new HttpException(
          error.body?.message ?? error.message,
          error.statusCode,
        );
      }
      throw error;
    }
  }
}
