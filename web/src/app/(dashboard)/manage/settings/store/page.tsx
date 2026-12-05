import type { Metadata } from 'next';
import Link from 'next/link';
import { DashboardShell } from '@/dashboard/shell';
import { StoreSettings } from '@/dashboard/store-settings';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Store settings' };

export default async function StoreSettingsPage({
  searchParams,
}: PageProps<'/manage/settings/store'>) {
  const access = await requireDashboardAccess(
    '/manage/settings/store',
    searchParams,
  );
  const api = await getServerApi();
  const result = await api
    .request('/api/v1/stores/me', 'get')
    .then(({ body }) => ({ store: body.data }))
    .catch((error: unknown) => {
      if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
        return { message: error.message };
      }
      throw error;
    });
  const store = 'store' in result ? result.store : undefined;

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Store settings</h1>
      {store &&
      access.canManageStoreProfile &&
      store.organizationId === access.store?.organizationId ? (
        <StoreSettings key={store.id} store={store} />
      ) : (
        <section className="mt-6 max-w-xl rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
          <p role="status" className="text-sm text-gray-700">
            {'message' in result
              ? result.message
              : 'Store settings are unavailable for the current organization.'}
          </p>
          <Link
            href="/manage"
            className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline"
          >
            Back to Store management
          </Link>
        </section>
      )}
    </DashboardShell>
  );
}
