import type { Metadata } from 'next';
import Link from 'next/link';
import { DashboardShell } from '@/dashboard/shell';
import { buttonVariants } from '@/dashboard/ui/button';
import { getServerApi } from '@/lib/api/server';
import { PlatformUserControls } from '@/platform-users/controls';
import {
  isBanned,
  usersHref,
  usersPath,
  usersQuery,
} from '@/platform-users/display';
import {
  getPlatformUser,
  readPlatformUsers,
  requirePlatformUsersAccess,
} from '@/platform-users/server';

export const metadata: Metadata = { title: 'Platform user' };

export default async function PlatformUserPage({
  params,
  searchParams,
}: PageProps<'/admin/users/[userId]'>) {
  const { userId } = await params;
  const path = `/admin/users/${userId}` as const;
  const access = await requirePlatformUsersAccess(path, searchParams);
  const user = await getPlatformUser(userId);
  const query = usersQuery(await searchParams);
  const api = await getServerApi();
  const {
    body: { data },
  } = await readPlatformUsers(() =>
    api.request('/api/v1/platform/users/{userId}/sessions', 'get', {
      params: { userId },
    }),
  );
  const { sessions } = data;

  return (
    <DashboardShell access={access}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={usersHref(usersPath, query)}
          prefetch={false}
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          Back to users
        </Link>
        <Link
          href={usersHref(`${path}/edit`, query)}
          prefetch={false}
          className={buttonVariants({ variant: 'outline' })}
        >
          Edit user
        </Link>
      </div>
      <PlatformUserControls
        key={user.id}
        user={user}
        sessions={sessions}
        self={access.userId === user.id}
        banned={isBanned(user, Date.now())}
      />
    </DashboardShell>
  );
}
