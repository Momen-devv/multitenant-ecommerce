import type { Metadata } from 'next';
import { AccountSessions } from '@/account/account-sessions';
import { LinkedAccounts } from '@/account/linked-accounts';
import { PhoneSettings } from '@/account/phone-settings';
import {
  AccountDeactivation,
  EmailSettings,
  PasswordSettings,
} from '@/account/security-settings';
import { getAuthCapabilities } from '@/auth/capabilities';
import { DashboardShell } from '@/dashboard/shell';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Security' };

export default async function AccountSecurityPage({
  searchParams,
}: PageProps<'/account/security'>) {
  const access = await requireDashboardAccess(
    '/account/security',
    searchParams,
  );
  const api = await getServerApi();
  const [{ body: profile }, { body: accounts }, available, query] =
    await Promise.all([
      api.request('/api/v1/users/profile', 'get'),
      api.request('/api/v1/auth/list-accounts', 'get'),
      getAuthCapabilities(),
      searchParams,
    ]);
  const user = profile.data.sessionUser;

  return (
    <DashboardShell access={access}>
      <h1 className="mb-5 text-2xl font-semibold">Security</h1>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <div className="space-y-5">
          <EmailSettings
            email={user.email}
            verified={user.emailVerified}
            changed={query.emailChanged === '1'}
          />
          <PasswordSettings
            hasPassword={accounts.some(
              ({ providerId }) => providerId === 'credential',
            )}
          />
          <PhoneSettings
            phone={user.phoneNumber}
            verified={Boolean(user.phoneNumberVerified)}
            sms={available?.sms ?? null}
          />
        </div>
        <div className="space-y-5">
          <LinkedAccounts
            accounts={accounts.map(({ id, accountId, providerId }) => ({
              id,
              accountId,
              providerId,
            }))}
            available={available}
            linkFailed={typeof query.error === 'string'}
          />
          <AccountSessions
            key={access.sessionId}
            currentId={access.sessionId}
          />
          <AccountDeactivation />
        </div>
      </div>
    </DashboardShell>
  );
}
