import { PlatformAssistantAction, StoreAssistantAction } from '@/common/enums';
import {
  normalizeAssistantCommand,
  type AssistantField,
  type AssistantFields,
} from './assistant-command-fields';

type CommandExample = {
  label: string;
  example: string;
  readOnly?: true;
  requiredFields?: readonly AssistantField[];
};

export type AssistantCatalog = Record<string, CommandExample>;

export const assistantResultLimit = 10;
export const lowStockThreshold = 5;
export const storeReadActions = {
  TODAY_ORDERS: 'today_orders',
  LOW_STOCK: 'low_stock',
} as const;

const durationUnits = [
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
] as const;

export const storeAssistantCommands = {
  [StoreAssistantAction.INVITE_STORE_MANAGER]: {
    label: 'Invite a manager',
    example: 'Invite [email] as a manager',
    requiredFields: ['email'],
  },
  [StoreAssistantAction.INVITE_STORE_SUPPORT]: {
    label: 'Invite a support member',
    example: 'Invite [email] as a support member',
    requiredFields: ['email'],
  },
  [StoreAssistantAction.CANCEL_STORE_INVITATION]: {
    label: 'Cancel an invitation',
    example: 'Cancel the invitation for [email]',
    requiredFields: ['email'],
  },
  [StoreAssistantAction.MAKE_MEMBER_OWNER]: {
    label: 'Make a member an owner',
    example: 'Make [email] a Store owner',
    requiredFields: ['email'],
  },
  [StoreAssistantAction.MAKE_MEMBER_MANAGER]: {
    label: 'Make a member a manager',
    example: 'Make [email] a Store manager',
    requiredFields: ['email'],
  },
  [StoreAssistantAction.MAKE_MEMBER_SUPPORT]: {
    label: 'Make a member a support member',
    example: 'Change [email] to the support role',
    requiredFields: ['email'],
  },
  [StoreAssistantAction.REMOVE_STORE_MEMBER]: {
    label: 'Remove a Store member',
    example: 'Remove [email] from this Store',
    requiredFields: ['email'],
  },
  [StoreAssistantAction.LEAVE_STORE]: {
    label: 'Leave the Store',
    example: 'Leave this Store',
  },
} satisfies Record<
  Exclude<StoreAssistantAction, StoreAssistantAction.SOME_OTHER_ACTION>,
  CommandExample
>;

export const platformAssistantCommands = {
  [PlatformAssistantAction.BAN_USER]: {
    label: 'Ban a user',
    example: 'Permanently ban [email]',
    requiredFields: ['email'],
  },
  [PlatformAssistantAction.BAN_USER_WITH_TIME]: {
    label: 'Ban a user temporarily',
    example: 'Temporarily ban [email]',
    requiredFields: ['email', 'duration'],
  },
  [PlatformAssistantAction.UNBAN_USER]: {
    label: 'Unban a user',
    example: 'Unban [email]',
    requiredFields: ['email'],
  },
  [PlatformAssistantAction.DEACTIVATE_USER]: {
    label: 'Deactivate a user account',
    example: 'Deactivate the user account for [email]',
    requiredFields: ['email'],
  },
  [PlatformAssistantAction.ACTIVATE_USER]: {
    label: 'Reactivate a user account',
    example: 'Reactivate the user account for [email]',
    requiredFields: ['email'],
  },
  [PlatformAssistantAction.REVOKE_USER_SESSIONS]: {
    label: 'Revoke all user sessions',
    example: 'Revoke all sessions for [email]',
    requiredFields: ['email'],
  },
  [PlatformAssistantAction.LIST_USER_SESSIONS]: {
    label: 'List user sessions',
    example: 'List active sessions for [email]',
    requiredFields: ['email'],
    readOnly: true,
  },
  [PlatformAssistantAction.MAKE_USER_SUPER_ADMIN]: {
    label: 'Make a user a platform super admin',
    example: 'Make [email] a platform super admin',
    requiredFields: ['email'],
  },
  [PlatformAssistantAction.MAKE_USER_NORMAL_USER]: {
    label: 'Remove platform super admin access',
    example: 'Change [email] to a normal user',
    requiredFields: ['email'],
  },
  [PlatformAssistantAction.SUSPEND_STORE]: {
    label: 'Suspend a Store',
    example: 'Suspend Store [store slug]',
    requiredFields: ['store slug'],
  },
  [PlatformAssistantAction.REACTIVATE_STORE]: {
    label: 'Reactivate a Store',
    example: 'Reactivate Store [store slug]',
    requiredFields: ['store slug'],
  },
} satisfies Record<
  Exclude<PlatformAssistantAction, PlatformAssistantAction.SOME_OTHER_ACTION>,
  CommandExample
>;

export function formatCommandPreview(
  { example, requiredFields = [] }: CommandExample,
  fields: AssistantFields,
) {
  let preview = example;
  for (const field of requiredFields) {
    if (field !== 'duration') {
      preview = preview.replace(`[${field}]`, () => String(fields[field]));
    }
  }
  const { duration } = fields;
  if (!duration) return preview;

  const [unit, divisor] = durationUnits.find(
    ([, size]) => duration % size === 0,
  ) ?? ['second', 1];
  const amount = duration / divisor;
  return `${preview} for ${amount} ${unit}${amount === 1 ? '' : 's'}`;
}

export function getCommandHelp(command: string, catalog: AssistantCatalog) {
  const request = normalizeAssistantCommand(command);
  if (request !== '/commands' && request !== 'what can i do') return;

  return {
    action: 'list_commands',
    message: 'Choose an example and fill in any details shown in brackets.',
    commands: Object.entries(catalog).map(([action, { label, example }]) => ({
      action,
      label,
      example,
    })),
  };
}
