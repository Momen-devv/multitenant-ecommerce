import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { usersHref, usersQuery } from '@/platform-users/display';
import { PlatformUserForm } from '@/platform-users/form';
import {
  getPlatformUser,
  requirePlatformUsersAccess,
} from '@/platform-users/server';

export const metadata: Metadata = { title: 'Edit platform user' };

export default async function EditPlatformUserPage({
  params,
  searchParams,
}: PageProps<'/admin/users/[userId]/edit'>) {
  const { userId } = await params;
  const access = await requirePlatformUsersAccess(
    `/admin/users/${userId}/edit`,
    searchParams,
  );
  const user = await getPlatformUser(userId);
  const query = usersQuery(await searchParams);
  return (
    <DashboardShell access={access}>
      <PlatformUserForm
        user={user}
        backHref={usersHref(`/admin/users/${userId}`, query)}
        query={query}
      />
    </DashboardShell>
  );
}
