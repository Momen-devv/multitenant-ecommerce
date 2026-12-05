import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { StorePaymentSettings } from '@/dashboard/store-payment-settings';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

const pathname = '/manage/settings/payments';

export const metadata: Metadata = { title: 'Payments' };

export default async function PaymentsPage({
  searchParams,
}: PageProps<typeof pathname>) {
  const access = await requireDashboardAccess(pathname, searchParams);
  const { store } = access;
  const { stripe } = await searchParams;
  const result =
    store && access.canViewPaymentSettings
      ? await loadConnection(store.storeId)
      : { message: 'Select a Store where you are an owner or manager.' };

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Payments</h1>
      {store && result.connection ? (
        <StorePaymentSettings
          key={store.storeId}
          storeId={store.storeId}
          storeName={store.storeName}
          initialConnection={result.connection}
          canManage={access.canManagePayments}
          callback={
            stripe === 'return' || stripe === 'refresh' ? stripe : undefined
          }
        />
      ) : (
        <p
          role="status"
          className="mt-6 max-w-xl rounded-2xl border bg-white p-4 text-sm sm:p-6"
        >
          {result.message}
        </p>
      )}
    </DashboardShell>
  );
}

async function loadConnection(storeId: string) {
  const api = await getServerApi();
  try {
    const { body } = await api.request(
      '/api/v1/stores/me/payments/connection',
      'get',
      { headers: { 'x-expected-store-id': storeId } },
    );
    return body.data
      ? { connection: body.data }
      : { message: 'Payment status is unavailable.' };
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
