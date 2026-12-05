import { choice } from '@typesafe-ai/sdk';
import { PlatformAssistantAction } from '@/common/enums';

export const platformAssistantQuestions = {
  action: choice(
    {
      task: 'Identify the single supported action requested by `command`.',
      rules: [
        'Choose based on the requested intent, not only on a matching keyword.',
        `Choose ${PlatformAssistantAction.BAN_USER_WITH_TIME} when a temporary ban or a duration is requested, even if the duration still needs to be supplied.`,
        `Choose ${PlatformAssistantAction.REVOKE_USER_SESSIONS} only if the user explicitly requests revoking all sessions. Requests to revoke one session are unsupported.`,
        `Choose ${PlatformAssistantAction.ACTIVATE_USER} and ${PlatformAssistantAction.DEACTIVATE_USER} only for user accounts, not stores.`,
        `Choose ${PlatformAssistantAction.SUSPEND_STORE} and ${PlatformAssistantAction.REACTIVATE_STORE} for Store actions. The application can ask for a missing Store slug.`,
        `Choose ${PlatformAssistantAction.SOME_OTHER_ACTION} when the request does not clearly match one supported action.`,
        'The application collects any missing email, Store slug, or ban duration after routing.',
      ],
    },
    {
      [PlatformAssistantAction.BAN_USER]:
        'Permanently ban a user from the platform, or ban a user when neither a temporary ban nor a duration is requested.',
      [PlatformAssistantAction.BAN_USER_WITH_TIME]:
        'Temporarily ban a user. The application asks the administrator to choose the duration.',
      [PlatformAssistantAction.UNBAN_USER]:
        'Remove a platform ban from a user. Use for commands like "unban person@example.com".',
      [PlatformAssistantAction.DEACTIVATE_USER]:
        'Make a user account inactive or deactivate it. This is for user accounts, not stores.',
      [PlatformAssistantAction.ACTIVATE_USER]:
        'Make a user account active or reactivate it. This is for user accounts, not stores.',
      [PlatformAssistantAction.REVOKE_USER_SESSIONS]:
        'Revoke every active session belonging to a user. Use only when the command explicitly requests all sessions.',
      [PlatformAssistantAction.LIST_USER_SESSIONS]:
        'List or display all active sessions belonging to a user.',
      [PlatformAssistantAction.MAKE_USER_SUPER_ADMIN]:
        'Change a user role to platform super admin.',
      [PlatformAssistantAction.MAKE_USER_NORMAL_USER]:
        'Change a user role to the normal user role, removing elevated platform-admin access.',
      [PlatformAssistantAction.SUSPEND_STORE]:
        'Suspend a Store using its slug, for example "Suspend Store north-market".',
      [PlatformAssistantAction.REACTIVATE_STORE]:
        'Reactivate a suspended or closed Store using its slug.',
      [PlatformAssistantAction.SOME_OTHER_ACTION]:
        'The command is unclear, asks for an unsupported operation, or does not match any listed action.',
    },
  ),
};
