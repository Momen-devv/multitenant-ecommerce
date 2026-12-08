import type { Metadata } from 'next';
import Link from 'next/link';
import { BillingActions } from '@/billing/billing-actions';
import { recurringPrice } from '@/billing/plan-cards';
import { loadPlans } from '@/billing/plans';
import { checkoutDate, statusLabel } from '@/checkout/api';
import { DashboardShell } from '@/dashboard/shell';
import { ApiError } from '@/lib/api/client';
import type { StoreSubscription } from '@/lib/api/contracts';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Store billing' };
const billingPath = '/manage/billing';

export default async function BillingPage({
  searchParams,
}: PageProps<'/manage/billing'>) {
  const access = await requireDashboardAccess(billingPath, searchParams);
  const { store } = access;
  const api = await getServerApi();
  const ownedStore = access.canManageStoreProfile
    ? await api
        .request('/api/v1/stores/me', 'get')
        .then(({ body }) => body.data)
        .catch((error: unknown) => {
          if (
            error instanceof ApiError &&
            [401, 403, 404].includes(error.status)
          ) {
            return null;
          }
          throw error;
        })
    : null;
  const canManageBilling = ownedStore && ownedStore.id === store?.storeId;
  const query = await searchParams;
  const subscription = canManageBilling
    ? (await api.request('/api/v1/subscriptions/current', 'get')).body.data
    : null;
  const awaitingConfirmation = query.checkout === 'success' && !subscription;
  const catalog =
    canManageBilling &&
    ownedStore.status === 'active' &&
    !subscription &&
    !awaitingConfirmation
      ? await loadPlans(billingPath, query)
      : undefined;

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Store billing</h1>
      {canManageBilling ? (
        <>
          <p className="mt-1 text-sm text-gray-600">{ownedStore.name}</p>
          <section
            aria-labelledby="current-subscription"
            className="mt-6 max-w-2xl rounded-2xl border border-gray-200 bg-white"
          >
            <h2
              id="current-subscription"
              className="px-5 py-4 text-base font-medium sm:px-6"
            >
              Current subscription
            </h2>
            <div className="border-t border-gray-100 p-5 sm:p-6">
              {query.checkout === 'canceled' && (
                <p role="status" className="mb-4 text-sm text-gray-700">
                  You returned from Stripe without completing checkout.
                </p>
              )}
              {subscription ? (
                <SubscriptionDetails subscription={subscription} />
              ) : (
                <p role="status" className="text-sm text-gray-700">
                  {awaitingConfirmation
                    ? 'Waiting for subscription confirmation. Refresh to check for an update.'
                    : 'No current subscription.'}
                </p>
              )}
              {ownedStore.status !== 'active' && !subscription && (
                <p className="mt-3 text-sm text-gray-700">
                  This Store must be active to start checkout.
                </p>
              )}
            </div>
          </section>
          <div className="mt-4">
            <BillingActions key={ownedStore.id} catalog={catalog} />
          </div>
        </>
      ) : (
        <section className="mt-6 max-w-xl rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <p className="text-sm text-gray-700">
            Select a Store you own to manage billing.
          </p>
          <Link
            href="/manage"
            className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline"
          >
            Go to Store management
          </Link>
        </section>
      )}
    </DashboardShell>
  );
}

function SubscriptionDetails({
  subscription,
}: {
  subscription: StoreSubscription;
}) {
  const dates = [
    ['Period started', subscription.currentPeriodStart],
    ['Period ends', subscription.currentPeriodEnd],
    ['Trial ends', subscription.trialEndsAt],
    ['Scheduled cancellation', subscription.cancelAt],
  ] as const;

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      <dt className="text-gray-600">Plan</dt>
      <dd className="font-medium">{subscription.plan.name}</dd>
      <dt className="text-gray-600">Price</dt>
      <dd>{recurringPrice(subscription.price)}</dd>
      <dt className="text-gray-600">Status</dt>
      <dd className="font-medium">{statusLabel(subscription.status)}</dd>
      {dates.map(
        ([label, date]) =>
          date && (
            <div key={label} className="contents">
              <dt className="text-gray-600">{label}</dt>
              <dd>
                <time dateTime={date}>{checkoutDate(date)}</time>
              </dd>
            </div>
          ),
      )}
      {subscription.cancelAtPeriodEnd && !subscription.cancelAt && (
        <div className="contents">
          <dt className="text-gray-600">Scheduled cancellation</dt>
          <dd>At the end of this billing period</dd>
        </div>
      )}
    </dl>
  );
}
