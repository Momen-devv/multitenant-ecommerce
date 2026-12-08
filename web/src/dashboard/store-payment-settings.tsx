'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { checkoutDate, checkoutError, paymentLink } from '@/checkout/api';
import { api, ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { authHref } from '@/lib/auth/navigation';
import { SettingsCard } from './settings-card';
import { Button } from './ui/button';

type Connection = components['schemas']['StorePaymentConnectionResponseDto'];
type PaymentAction = 'onboarding' | 'refresh';

const statusDetails = {
  not_connected: ['Not connected', 'Connect Stripe to set up online payments.'],
  creating: ['Setup pending', 'Stripe account creation is in progress.'],
  onboarding_required: [
    'Setup incomplete',
    'Continue in Stripe to submit the remaining information.',
  ],
  ready: ['Ready', 'Stripe can process online payments for this Store.'],
  restricted: [
    'Restricted',
    'Stripe has restricted one or more payment capabilities.',
  ],
  deauthorized: [
    'Disconnected',
    'Stripe access was revoked. Contact support for help reconnecting.',
  ],
  review_required: [
    'Review required',
    'The payment account needs review before setup can continue.',
  ],
} satisfies Record<Connection['status'], [string, string]>;

export function StorePaymentSettings({
  storeId,
  storeName,
  initialConnection,
  canManage,
  callback,
}: {
  storeId: string;
  storeName: string;
  initialConnection: Connection;
  canManage: boolean;
  callback?: 'return' | 'refresh';
}) {
  const [connection, setConnection] = useState(initialConnection);
  const [pending, setPending] = useState<PaymentAction>();
  const [error, setError] = useState<string>();
  const [refreshed, setRefreshed] = useState(false);
  const [storeChanged, setStoreChanged] = useState(false);
  const actionInFlight = useRef(false);
  const onboardingKey = useRef<string | undefined>(undefined);
  const { connected, ready, status } = connection;
  const [label, description] = statusDetails[status];
  const canOnboard =
    canManage &&
    !ready &&
    (status === 'not_connected' ||
      status === 'creating' ||
      status === 'onboarding_required' ||
      (status === 'restricted' && connection.requirementsDue.length > 0));
  const canRefresh = canManage && connected && status !== 'deauthorized';

  async function run(action: PaymentAction) {
    if (actionInFlight.current || storeChanged) return;
    actionInFlight.current = true;
    setPending(action);
    setError(undefined);
    setRefreshed(false);
    const headers = { 'x-expected-store-id': storeId };
    let leaving = false;

    try {
      if (action === 'onboarding') {
        onboardingKey.current ??= crypto.randomUUID();
        const { body } = await api.request(
          '/api/v1/stores/me/payments/onboarding',
          'post',
          {
            headers: { ...headers, 'Idempotency-Key': onboardingKey.current },
            body: {},
          },
        );
        const destination = paymentLink(body.data?.onboardingUrl);
        if (!destination) throw new Error('Missing Stripe onboarding link.');
        window.location.assign(destination);
        leaving = true;
      } else {
        const { body } = await api.request(
          '/api/v1/stores/me/payments/refresh',
          'post',
          { headers, body: {} },
        );
        if (!body.data) throw new Error('Missing payment status.');
        setConnection(body.data);
        setRefreshed(true);
      }
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'unauthenticated') {
        window.location.replace(
          authHref(
            '/sign-in',
            window.location.pathname + window.location.search,
          ),
        );
        return;
      }
      setError(
        checkoutError(
          error,
          action === 'onboarding'
            ? 'Could not open Stripe onboarding. Try again.'
            : 'Could not refresh payment status from Stripe. Try again.',
        ),
      );
      if (error instanceof ApiError && error.code === 'ACTIVE_STORE_CHANGED') {
        setStoreChanged(true);
      } else if (
        error instanceof ApiError &&
        [409, 503].includes(error.status)
      ) {
        // The API may persist a new connection state before returning an error.
        try {
          const { body } = await api.request(
            '/api/v1/stores/me/payments/connection',
            'get',
            { headers },
          );
          if (body.data) setConnection(body.data);
        } catch (readError) {
          if (
            readError instanceof ApiError &&
            readError.code === 'ACTIVE_STORE_CHANGED'
          ) {
            setStoreChanged(true);
            setError(readError.message);
          }
        }
      }
    } finally {
      if (!leaving) {
        actionInFlight.current = false;
        setPending(undefined);
      }
    }
  }

  return (
    <SettingsCard
      labelledBy="store-payment-account"
      className="mt-6 max-w-2xl space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="store-payment-account" className="text-lg font-semibold">
            Stripe Connect
          </h2>
          <p className="text-sm text-gray-600">{storeName}</p>
        </div>
        <span
          role="status"
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            ready
              ? 'bg-success-50 text-success-700'
              : 'bg-gray-100 text-gray-700'
          }`}
        >
          {label}
        </span>
      </div>
      <p className="text-sm text-gray-700">{description}</p>
      {callback === 'return' && !refreshed && canRefresh && (
        <p className="text-sm text-gray-700" role="status">
          You returned from Stripe. Refresh status to check for updates.
        </p>
      )}
      {callback === 'refresh' && canOnboard && (
        <p className="text-sm text-gray-700" role="status">
          This Stripe link is no longer valid. Continue setup to open a new
          link.
        </p>
      )}
      {connected && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-gray-600">Charges</dt>
          <dd>{connection.chargesEnabled ? 'Enabled' : 'Disabled'}</dd>
          <dt className="text-gray-600">Payouts</dt>
          <dd>{connection.payoutsEnabled ? 'Enabled' : 'Disabled'}</dd>
          <dt className="text-gray-600">Card payments</dt>
          <dd>{connection.cardPaymentsActive ? 'Active' : 'Inactive'}</dd>
          {connection.checkedAt && (
            <>
              <dt className="text-gray-600">Last checked</dt>
              <dd>
                <time dateTime={connection.checkedAt}>
                  {checkoutDate(connection.checkedAt)}
                </time>
              </dd>
            </>
          )}
        </dl>
      )}
      {connection.disabledReason && (
        <p className="break-words text-sm text-gray-700">
          {connection.disabledReason}
        </p>
      )}
      {connection.requirementsDue.length > 0 && (
        <p className="text-sm text-gray-700">
          Stripe has {connection.requirementsDue.length}{' '}
          {connection.requirementsDue.length === 1
            ? 'outstanding requirement'
            : 'outstanding requirements'}
          .
        </p>
      )}
      {!canManage && (
        <p className="text-sm text-gray-600">
          Only the Store owner can manage the Stripe connection.
        </p>
      )}
      {(canOnboard || canRefresh) && (
        <div className="flex flex-wrap gap-3">
          {canOnboard && (
            <Button
              disabled={Boolean(pending) || storeChanged}
              onClick={() => run('onboarding')}
            >
              {pending === 'onboarding'
                ? 'Opening Stripe…'
                : status === 'not_connected' && callback !== 'refresh'
                  ? 'Connect Stripe'
                  : 'Continue setup'}
            </Button>
          )}
          {canRefresh && (
            <Button
              variant="outline"
              disabled={Boolean(pending) || storeChanged}
              onClick={() => run('refresh')}
            >
              {pending === 'refresh' ? 'Refreshing…' : 'Refresh status'}
            </Button>
          )}
        </div>
      )}
      {refreshed && (
        <p role="status" className="text-sm text-gray-700">
          Payment status refreshed.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {storeChanged && (
        <a
          href="/manage/settings/payments"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          Open payment settings for the current Store
        </a>
      )}
      {ready && !storeChanged && (
        <Link
          href="/manage/settings/checkout"
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          Open checkout settings
        </Link>
      )}
    </SettingsCard>
  );
}
