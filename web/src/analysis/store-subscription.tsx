import type { components } from '@/lib/api/schema';
import { SettingsCard } from '@/dashboard/settings-card';

type Subscription = components['schemas']['AnalysisSubscriptionDto'];
const date = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

export function StoreSubscription({
  subscription,
  unavailable,
}: {
  subscription: Subscription | null;
  unavailable?: boolean;
}) {
  return (
    <SettingsCard labelledBy="subscription">
      <h2 id="subscription" className="scroll-mt-24 text-lg font-semibold">
        Subscription
      </h2>
      {unavailable ? (
        <p className="mt-3 text-sm text-gray-600">
          Subscription details are unavailable. Reload the page to retry.
        </p>
      ) : !subscription ? (
        <p className="mt-3 text-sm text-gray-600">
          No matching subscription was found for this store.
        </p>
      ) : (
        <>
          <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-gray-600">Plan</dt>
              <dd>
                {subscription.plan} ·{' '}
                {subscription.interval === 'year' ? 'Yearly' : 'Monthly'}
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Status</dt>
              <dd className="capitalize">
                {subscription.status.replaceAll('_', ' ')}
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Period ends</dt>
              <dd>
                {subscription.periodEnd ? (
                  <time dateTime={subscription.periodEnd}>
                    {date.format(new Date(subscription.periodEnd))} UTC
                  </time>
                ) : (
                  'Unavailable'
                )}
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Scheduled cancellation</dt>
              <dd>
                {subscription.cancelAt ? (
                  <time dateTime={subscription.cancelAt}>
                    {date.format(new Date(subscription.cancelAt))} UTC
                  </time>
                ) : subscription.cancelAtPeriodEnd ? (
                  'At period end'
                ) : (
                  'None scheduled'
                )}
              </dd>
            </div>
          </dl>
          {(subscription.status === 'past_due' ||
            subscription.status === 'unpaid') && (
            <p className="mt-4 text-sm">
              Contact the store owner about the outstanding payment.
            </p>
          )}
        </>
      )}
    </SettingsCard>
  );
}
