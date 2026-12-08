import 'server-only';

import { notFound } from 'next/navigation';
import { ApiError } from '@/lib/api/client';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export async function requirePlatformStoresAccess(
  path: '/admin/stores' | `/admin/stores/${string}`,
  searchParams: Parameters<typeof requireDashboardAccess>[1],
) {
  const access = await requireDashboardAccess(path, searchParams);
  if (!access.isSuperAdmin) notFound();
  return access;
}

export async function readPlatformStores<T>(request: () => Promise<T>) {
  try {
    return await request();
  } catch (error) {
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
      notFound();
    }
    throw error;
  }
}
