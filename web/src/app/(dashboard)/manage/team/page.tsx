import type { Metadata } from 'next';
import Link from 'next/link';
import { DashboardShell } from '@/dashboard/shell';
import { SettingsCard } from '@/dashboard/settings-card';
import { StoreTeam } from '@/dashboard/store-team';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Store team' };

export default async function TeamPage({
  searchParams,
}: PageProps<'/manage/team'>) {
  const access = await requireDashboardAccess('/manage/team', searchParams);
  const { store, canManageStoreInvitations, canChangeStoreStaffRoles } = access;
  const team =
    store && access.canViewStoreTeam
      ? await loadTeam(store.storeId, canManageStoreInvitations)
      : null;

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Store team</h1>
      {store && <p className="mt-1 text-sm text-gray-600">{store.storeName}</p>}
      {store && team?.data ? (
        <StoreTeam
          storeId={store.storeId}
          storeName={store.storeName}
          userId={access.userId}
          members={team.data.members}
          invitations={team.data.invitations}
          canManageInvitations={canManageStoreInvitations}
          canChangeRoles={canChangeStoreStaffRoles}
          now={Date.now()}
        />
      ) : (
        <SettingsCard labelledBy="team-access" className="mt-6">
          <h2 id="team-access" className="font-semibold">
            Store access
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {team?.error ?? 'Open a Store where you are a team member.'}
          </p>
          <Link
            href="/manage"
            className="mt-3 inline-block text-sm text-brand-600 hover:underline"
          >
            Store management
          </Link>
        </SettingsCard>
      )}
    </DashboardShell>
  );
}

async function loadTeam(storeId: string, canManageInvitations: boolean) {
  const api = await getServerApi();
  const headers = { 'x-expected-store-id': storeId };
  try {
    const [members, invitations] = await Promise.all([
      api.request('/api/v1/stores/me/members', 'get', {
        headers,
        query: { limit: 100 },
      }),
      canManageInvitations
        ? api.request('/api/v1/stores/me/invitations', 'get', { headers })
        : null,
    ]);
    return {
      data: {
        members: members.body.data.members,
        invitations:
          invitations?.body.data.filter(({ status }) => status === 'pending') ??
          [],
      },
    };
  } catch (error) {
    if (
      error instanceof ApiError &&
      [400, 401, 403, 404, 409].includes(error.status)
    ) {
      return { error: error.message };
    }
    throw error;
  }
}
