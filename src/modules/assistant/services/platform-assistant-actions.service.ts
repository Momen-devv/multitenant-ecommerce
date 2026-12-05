import { ConflictException, HttpException, Injectable } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { PlatformAssistantAction } from '@/common/enums';
import {
  ASSISTANT_REPOSITORY,
  type IAssistantRepository,
} from '../interfaces/repos';
import { AuthRole } from '@/common/enums';
import { PlatformUsersService } from '@/modules/users/services/platform-users.service';
import { PlatformStoresService } from '@/modules/stores/services/platform-stores.service';
import type { AssistantHeaders } from '../types';
import type { AssistantFields } from '../commands/assistant-command-fields';
import {
  STORE_REPOSITORY,
  type IStoreRepository,
} from '@/modules/stores/interfaces/repos';

type ExecutablePlatformAssistantAction = Exclude<
  PlatformAssistantAction,
  PlatformAssistantAction.SOME_OTHER_ACTION
>;

@Injectable()
export class PlatformAssistantActionsService {
  constructor(
    @Inject(ASSISTANT_REPOSITORY)
    private readonly assistantRepository: IAssistantRepository,
    private readonly platformUsersService: PlatformUsersService,
    private readonly platformStoresService: PlatformStoresService,
    @Inject(STORE_REPOSITORY) private readonly stores: IStoreRepository,
  ) {}

  async executeAction(
    action: ExecutablePlatformAssistantAction,
    fields: AssistantFields,
    headers: AssistantHeaders,
    actorId: string,
  ) {
    switch (action) {
      case PlatformAssistantAction.REVOKE_USER_SESSIONS: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        await this.platformUsersService.revokeUserSessions(
          userId,
          this.assistantActionReason,
          actorId,
          headers,
        );

        return {
          action,
          email,
          status: 'completed' as const,
          message: `All sessions for ${email} were revoked successfully.`,
        };
      }

      case PlatformAssistantAction.LIST_USER_SESSIONS: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        const result = await this.platformUsersService.listUserSessions(
          userId,
          headers,
        );

        return {
          action,
          email,
          status: 'completed' as const,
          message: `Sessions for ${email} retrieved successfully.`,
          sessions: result.sessions,
        };
      }

      case PlatformAssistantAction.DEACTIVATE_USER: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        try {
          await this.platformUsersService.deactivateUser(
            userId,
            this.assistantActionReason,
            actorId,
            headers,
          );
        } catch (error) {
          if (!(error instanceof ConflictException)) throw error;

          return {
            action,
            email,
            status: 'failed' as const,
            message: error.message,
          };
        }

        return {
          action,
          email,
          status: 'completed' as const,
          message: `User ${email} was deactivated successfully.`,
        };
      }

      case PlatformAssistantAction.ACTIVATE_USER: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        try {
          await this.platformUsersService.reactivateUser(
            userId,
            this.assistantActionReason,
            actorId,
            headers,
          );
        } catch (error) {
          if (!(error instanceof ConflictException)) throw error;

          return {
            action,
            email,
            status: 'failed' as const,
            message: error.message,
          };
        }

        return {
          action,
          email,
          status: 'completed' as const,
          message: `User ${email} was activated successfully.`,
        };
      }

      case PlatformAssistantAction.BAN_USER: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        await this.platformUsersService.banUser(
          userId,
          { reason: this.assistantActionReason },
          actorId,
          headers,
        );

        return {
          action,
          email,
          status: 'completed' as const,
          message: `User ${email} was banned successfully.`,
        };
      }
      case PlatformAssistantAction.BAN_USER_WITH_TIME: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        const banExpiresIn = fields.duration;
        if (banExpiresIn === undefined) {
          return {
            action,
            email,
            status: 'failed' as const,
            message: 'Choose a ban duration before confirming the action.',
          };
        }

        await this.platformUsersService.banUser(
          userId,
          {
            reason: this.assistantActionReason,
            expiresIn: banExpiresIn,
          },
          actorId,
          headers,
        );

        return {
          action,
          email,
          status: 'completed' as const,
          message: `User ${email} was banned for a limited time successfully.`,
        };
      }
      case PlatformAssistantAction.UNBAN_USER: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        await this.platformUsersService.unbanUser(
          userId,
          this.assistantActionReason,
          actorId,
          headers,
        );

        return {
          action,
          email,
          status: 'completed' as const,
          message: `User ${email} was unbanned successfully.`,
        };
      }
      case PlatformAssistantAction.MAKE_USER_SUPER_ADMIN: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        await this.platformUsersService.setRole(
          userId,
          {
            role: AuthRole.PLATFORM_SUPER_ADMIN,
            reason: this.assistantActionReason,
          },
          actorId,
          headers,
        );

        return {
          action,
          email,
          status: 'completed' as const,
          message: `User ${email} was made a platform super admin successfully.`,
        };
      }

      case PlatformAssistantAction.MAKE_USER_NORMAL_USER: {
        const { email } = fields;
        if (!email) return this.missingEmailResponse(action);

        const userId = await this.assistantRepository.findUserIdByEmail(email);
        if (!userId) return this.userNotFoundResponse(action, email);

        await this.platformUsersService.setRole(
          userId,
          {
            role: AuthRole.USER,
            reason: this.assistantActionReason,
          },
          actorId,
          headers,
        );

        return {
          action,
          email,
          status: 'completed' as const,
          message: `User ${email} was made a normal user successfully.`,
        };
      }

      case PlatformAssistantAction.SUSPEND_STORE:
      case PlatformAssistantAction.REACTIVATE_STORE: {
        const storeSlug = fields['store slug'];
        if (!storeSlug) {
          return {
            action,
            status: 'failed' as const,
            message:
              'Provide the Store slug, for example "Suspend Store north-market".',
          };
        }
        const store = await this.stores.findBySlug(storeSlug);
        if (!store) {
          return {
            action,
            storeSlug,
            status: 'failed' as const,
            message: 'No Store was found with the slug ' + storeSlug + '.',
          };
        }

        const suspending = action === PlatformAssistantAction.SUSPEND_STORE;
        try {
          if (suspending) {
            await this.platformStoresService.suspendStore(
              store.id,
              actorId,
              this.assistantActionReason,
            );
          } else {
            await this.platformStoresService.reactivateStore(
              store.id,
              actorId,
              this.assistantActionReason,
            );
          }
        } catch (error) {
          return this.storeActionErrorResponse(action, storeSlug, error);
        }

        return {
          action,
          storeSlug,
          status: 'completed' as const,
          message:
            'Store ' +
            storeSlug +
            (suspending ? ' was suspended.' : ' was reactivated.'),
        };
      }
      default:
        return this.assertUnreachable(action);
    }
  }

  private missingEmailResponse(action: PlatformAssistantAction) {
    return {
      action,
      status: 'failed' as const,
      message: 'You should provide valid email in command to do this action.',
    };
  }

  private userNotFoundResponse(action: PlatformAssistantAction, email: string) {
    return {
      action,
      email,
      status: 'failed' as const,
      message: 'No user was found with the provided email.',
    };
  }

  private storeActionErrorResponse(
    action: PlatformAssistantAction,
    storeSlug: string,
    error: unknown,
  ) {
    return {
      action,
      storeSlug,
      status: 'failed' as const,
      message:
        error instanceof HttpException
          ? error.message
          : 'The store action could not be completed. Please try again.',
    };
  }

  private assertUnreachable(action: never): never {
    void action;
    throw new Error('Unhandled platform assistant action');
  }

  private readonly assistantActionReason =
    'Action performed by the ai assistant';
}
