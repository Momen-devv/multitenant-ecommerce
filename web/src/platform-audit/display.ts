import type { components } from '@/lib/api/schema';

export type AuditEvent = components['schemas']['PlatformAuditEventDto'];
export type AuditPage = components['schemas']['PlatformAuditPageDto'];

export const actionLabels = {
  'store.closed': 'Store closed',
  'store.suspended': 'Store suspended',
  'store.reactivated': 'Store reactivated',
  'platform_user.created': 'User created',
  'platform_user.updated': 'User details updated',
  'platform_user.role_changed': 'User role changed',
  'platform_user.banned': 'User banned',
  'platform_user.unbanned': 'User unbanned',
  'platform_user.session_revoked': 'User session revoked',
  'platform_user.sessions_revoked': 'All user sessions revoked',
  'platform_user.deactivated': 'User deactivated',
  'platform_user.reactivated': 'User reactivated',
  'platform_user.password_reset_requested': 'Password reset requested',
  'platform_user.impersonated': 'Impersonation started',
  'platform_user.impersonation_stopped': 'Impersonation ended',
} satisfies Record<AuditEvent['action'], string>;

export function auditCursor(value: string | string[] | undefined) {
  return typeof value === 'string' &&
    /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value)
    ? value
    : undefined;
}

export function auditDate(value: string | string[] | undefined) {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value))
    return;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isFinite(date.getTime()) && date.toISOString().startsWith(value))
    return value;
}
