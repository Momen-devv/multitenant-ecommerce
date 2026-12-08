import 'server-only';

import { notFound } from 'next/navigation';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export async function requirePlatformUsersAccess(
  path: '/admin/users' | `/admin/users/${string}`,
  searchParams: Parameters<typeof requireDashboardAccess>[1],
) {
  const access = await requireDashboardAccess(path, searchParams);
  if (!access.isSuperAdmin) notFound();
  return access;
}

export async function readPlatformUsers<T>(request: () => Promise<T>) {
  try {
    return await request();
  } catch (error) {
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
      notFound();
    }
    throw error;
  }
}

export async function getPlatformUser(userId: string) {
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(userId)) notFound();
  const api = await getServerApi();
  const { body } = await readPlatformUsers(() =>
    api.request('/api/v1/platform/users/{userId}', 'get', {
      params: { userId },
    }),
  );
  return body.data;
}
