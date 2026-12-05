import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { StoreCheckoutSettings } from '@/dashboard/store-checkout-settings';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

const pathname = '/manage/settings/checkout';

export const metadata: Metadata = { title: 'Checkout settings' };

export default async function CheckoutSettingsPage({
  searchParams,
}: PageProps<typeof pathname>) {
  const access = await requireDashboardAccess(pathname, searchParams);
  const store = access.store;
  const result =
    store && access.canViewCheckoutSettings
      ? await loadSettings(store.storeId)
      : {
          message:
            'Checkout settings require an active Store and owner or manager access.',
        };

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Checkout settings</h1>
      {store && result.settings ? (
        <StoreCheckoutSettings
          key={`${store.storeId}:${result.settings.version}`}
          storeId={store.storeId}
          storeName={store.storeName}
          settings={result.settings}
          canEdit={access.canEditCheckoutSettings}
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

async function loadSettings(storeId: string) {
  const api = await getServerApi();
  try {
    const { body } = await api.request(
      '/api/v1/stores/me/checkout-settings',
      'get',
      {
        headers: { 'x-expected-store-id': storeId },
      },
    );
    return body.data
      ? { settings: body.data }
      : { message: 'Checkout settings are unavailable.' };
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
