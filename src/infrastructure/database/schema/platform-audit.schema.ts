import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { generateUUIDv7 } from '@/common/utils';

export const PLATFORM_USER_AUDIT_ACTIONS = [
  'platform_user.created',
  'platform_user.updated',
  'platform_user.role_changed',
  'platform_user.banned',
  'platform_user.unbanned',
  'platform_user.session_revoked',
  'platform_user.sessions_revoked',
  'platform_user.deactivated',
  'platform_user.reactivated',
  'platform_user.password_reset_requested',
  'platform_user.impersonated',
  'platform_user.impersonation_stopped',
] as const;

export const platformUserAuditAction = pgEnum(
  'platform_user_audit_action',
  PLATFORM_USER_AUDIT_ACTIONS,
);

export const platformAuditOutcome = pgEnum('platform_audit_outcome', [
  'pending',
  'completed',
  'unconfirmed',
]);

export const platformUserAudit = pgTable(
  'platform_user_audit',
  {
    id: uuid('id').$defaultFn(generateUUIDv7).primaryKey(),
    action: platformUserAuditAction('action').notNull(),
    // Retain references to accounts that may later be deleted.
    actorId: text('actor_id'),
    targetUserId: text('target_user_id'),
    reason: text('reason').notNull(),
    previousRole: text('previous_role'),
    newRole: text('new_role'),
    outcome: platformAuditOutcome('outcome').default('pending').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('platform_user_audit_created_idx').on(table.createdAt, table.id),
  ],
);
