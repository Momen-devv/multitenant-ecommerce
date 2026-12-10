import type { Metadata } from 'next';
import Link from 'next/link';
import { AnalysisScreen } from '@/analysis/analysis-screen';
import { ownerAnalysisEnabled } from '@/analysis/flags';
import { CreateStoreForm } from '@/dashboard/create-store-form';
import { DashboardShell } from '@/dashboard/shell';
import { storeStatusLabel } from '@/dashboard/store-status';
import { StorePicker } from '@/dashboard/store-picker';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Store management' };

export default async function ManagePage({
  searchParams,
}: PageProps<'/manage'>) {
  const access = await requireDashboardAccess('/manage', searchParams);
  const { store, myStores } = access;

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Store management</h1>
      {store ? (
        <section
          className="mt-6 max-w-xl rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
          aria-labelledby="active-store"
        >
          <h2 id="active-store" className="text-lg font-semibold">
            {store.storeName}
          </h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-gray-600">Staff role</dt>
            <dd className="capitalize">{store.membershipRole}</dd>
            <dt className="text-gray-600">Status</dt>
            <dd>{storeStatusLabel(store.status)}</dd>
            <dt className="text-gray-600">Currency</dt>
            <dd>{store.currency.toUpperCase()}</dd>
          </dl>
          {access.canManageStoreProfile && (
            <Link
              href="/manage/settings/store"
              className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline"
            >
              Store settings
            </Link>
          )}
        </section>
      ) : null}
      {store &&
        access.canManageStoreProfile &&
        ownerAnalysisEnabled(store.storeId) && (
          <AnalysisScreen
            key={`${access.sessionId}:${store.storeId}`}
            view={{ scope: 'owner', tab: 'overview' }}
            filters={{}}
            owner={{
              id: store.storeId,
              name: store.storeName,
              canViewProducts: access.canViewProducts,
            }}
            summary
          />
        )}
      {myStores === null ? (
        <p role="alert" className="mt-6 text-sm text-red-700">
          Could not load your stores. Reload the page to try again.
        </p>
      ) : !store && myStores?.length ? (
        <section
          className="mt-6 max-w-xl rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
          aria-labelledby="my-stores"
        >
          <h2 id="my-stores" className="mb-4 text-lg font-semibold">
            My Stores
          </h2>
          <StorePicker stores={myStores} autoOpenSingleStore />
        </section>
      ) : !store ? (
        <>
          <CreateStoreForm />
          <Link
            href="/account/invitations"
            className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline"
          >
            View store invitations
          </Link>
        </>
      ) : null}
    </DashboardShell>
  );
}
