import type { StoreInvitation } from '@/lib/api/contracts';

export function staffRoleLabel(role: string) {
  return role
    .split(',')
    .map((value) => {
      const name = value.trim();
      return name.charAt(0).toUpperCase() + name.slice(1);
    })
    .join(', ');
}

const expiryDate = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

export function formatInvitationExpiry(expiresAt: string) {
  return `${expiryDate.format(new Date(expiresAt))} UTC`;
}

export function invitationExpired(invitation: StoreInvitation, now: number) {
  return Date.parse(invitation.expiresAt) <= now;
}
