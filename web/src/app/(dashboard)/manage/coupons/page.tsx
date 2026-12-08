import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { couponsEndpoint } from '@/dashboard/coupons-api';
import { StoreCoupons } from '@/dashboard/store-coupons';
import { getServerApi } from '@/lib/api/server';
import { ApiError } from '@/lib/api/client';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

const pathname = '/manage/coupons';

export const metadata: Metadata = { title: 'Coupons' };

export default async function CouponsPage({
  searchParams,
}: PageProps<typeof pathname>) {
  const access = await requireDashboardAccess(pathname, searchParams);
  const { after } = await searchParams;
  const cursor =
    typeof after === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/.test(after)
      ? after
      : undefined;
  const store = access.store;
  const result =
    store && access.canManageCoupons
      ? await loadCoupons(store.storeId, cursor)
      : { message: 'Select a store you own to manage its coupons.' };

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Coupons</h1>
      {store && result.coupons ? (
        <StoreCoupons
          key={store.storeId}
          storeId={store.storeId}
          storeName={store.storeName}
          page={result.coupons}
          after={cursor}
          asOf={new Date().toISOString()}
        />
      ) : (
        <p role="status" className="mt-4 text-sm">
          {result.message}
        </p>
      )}
    </DashboardShell>
  );
}

async function loadCoupons(storeId: string, after?: string) {
  const api = await getServerApi();
  try {
    const { body } = await api.request(couponsEndpoint, 'get', {
      headers: { 'x-expected-store-id': storeId },
      query: { after },
    });
    return body.data
      ? { coupons: body.data }
      : { message: 'Coupons are unavailable.' };
  } catch (error) {
    if (
      error instanceof ApiError &&
      [401, 403, 404, 409].includes(error.status)
    ) {
      return { message: error.message };
    }
    throw error;
  }
}
