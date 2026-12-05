import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { usersHref, usersPath, usersQuery } from '@/platform-users/display';
import { PlatformUserForm } from '@/platform-users/form';
import { requirePlatformUsersAccess } from '@/platform-users/server';

export const metadata: Metadata = { title: 'Create platform user' };

export default async function CreatePlatformUserPage({
  searchParams,
}: PageProps<'/admin/users/new'>) {
  const access = await requirePlatformUsersAccess(
    '/admin/users/new',
    searchParams,
  );
  const query = usersQuery(await searchParams);
  return (
    <DashboardShell access={access}>
      <PlatformUserForm backHref={usersHref(usersPath, query)} query={query} />
    </DashboardShell>
  );
}
