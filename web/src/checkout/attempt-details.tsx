'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, buttonVariants } from '@/dashboard/ui/button';
import { api, ApiError } from '@/lib/api/client';
import { orderHref } from '@/orders/api';
import { formatPrice } from '@/storefront/product-display';
import {
  attemptEndpoint,
  cancelAttemptEndpoint,
  checkoutData,
  checkoutDate,
  checkoutError,
  paymentLink,
  statusLabel,
  type CheckoutResult,
} from './api';
import { PurchaseSummary } from './purchase-summary';

export function AttemptDetails({
  initial,
  stripeReturn,
}: {
  initial: CheckoutResult;
  stripeReturn?: 'payment' | 'cancel';
}) {
  const [attempt, setAttempt] = useState(initial);
  const [pending, setPending] = useState<'refresh' | 'cancel'>();
  const [error, setError] = useState<string>();
  const requestInFlight = useRef(false);
  const cancelKey = useRef<string>(null);
  const { attemptId, status, order } = attempt;
  const url = paymentLink(attempt.paymentUrl);
  const canCancel =
    status !== 'cancelling' && attempt.allowedActions.includes('cancel');
  const shouldPoll =
    !attempt.paymentReviewRequired &&
    (status === 'creating' ||
      status === 'cancelling' ||
      (status === 'pending' && stripeReturn === 'payment'));

  const request = useCallback(
    async (action: 'refresh' | 'poll' | 'cancel') => {
      if (requestInFlight.current) return;
      requestInFlight.current = true;
      if (action !== 'poll') {
        setPending(action);
        setError(undefined);
      }
      const params = { attemptId };
      try {
        const { body } =
          action === 'cancel'
            ? await api.request(cancelAttemptEndpoint, 'post', {
                params,
                headers: {
                  'Idempotency-Key': (cancelKey.current ??=
                    crypto.randomUUID()),
                },
              })
            : await api.request(attemptEndpoint, 'get', { params });
        setAttempt(checkoutData(body));
        if (action === 'cancel') cancelKey.current = null;
      } catch (error) {
        if (action !== 'poll') {
          setError(
            checkoutError(
              error,
              action === 'cancel'
                ? 'Could not confirm cancellation. Try again or refresh the status.'
                : 'Could not refresh the status. Try again.',
            ),
          );
        }
        if (
          error instanceof ApiError &&
          error.code === 'PAYMENT_ALREADY_COMPLETED'
        ) {
          try {
            const { body } = await api.request(attemptEndpoint, 'get', {
              params,
            });
            setAttempt(checkoutData(body));
          } catch {
            // The refresh button can retry if the follow-up read fails.
          }
        }
      } finally {
        requestInFlight.current = false;
        if (action !== 'poll') setPending(undefined);
      }
    },
    [attemptId],
  );

  useEffect(() => {
    if (!shouldPoll) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') void request('poll');
    }, 5000);
    return () => window.clearInterval(interval);
  }, [request, shouldPoll]);

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link href="/account/checkouts" className="text-sm underline">
        All checkouts
      </Link>
      <h1 className="text-2xl font-semibold">
        {order ? 'Order confirmation' : 'Checkout details'}
      </h1>
      <div className="space-y-4 rounded-lg border border-border bg-white p-5">
        <h2 className="text-lg font-semibold">{attempt.storeName}</h2>
        <div role="status" className="space-y-1 text-sm">
          <p className="font-semibold">
            {order
              ? `Order ${statusLabel(order.status).toLowerCase()}`
              : statusLabel(status)}
          </p>
          {order ? (
            <>
              <p>Order number {order.id}</p>
              <p>
                {order.paymentMethod === 'cash_on_delivery' &&
                order.paymentStatus === 'unpaid'
                  ? 'Payment is due on delivery.'
                  : `Payment · ${statusLabel(order.paymentStatus)}`}
              </p>
            </>
          ) : status === 'creating' ? (
            <p>
              Preparing the payment page. You can return to this checkout later.
            </p>
          ) : status === 'cancelling' ? (
            <p>Cancellation is in progress.</p>
          ) : status === 'pending' && stripeReturn === 'payment' ? (
            <p>Waiting for payment confirmation.</p>
          ) : status === 'pending' && stripeReturn === 'cancel' ? (
            <p>
              You returned from Stripe. You can resume payment or cancel the
              checkout.
            </p>
          ) : null}
          {attempt.paymentReviewRequired && (
            <p>This payment is under review.</p>
          )}
        </div>
        {order ? (
          <PurchaseSummary purchase={order} />
        ) : (
          <div className="space-y-1 text-sm">
            <p className="font-semibold">
              {formatPrice(attempt.total, attempt.currency)}
            </p>
            <p>Payment method · {statusLabel(attempt.paymentMethod)}</p>
            {attempt.expiresAt &&
              ['pending', 'cancelling'].includes(status) && (
                <p>
                  Payment expires{' '}
                  <time dateTime={attempt.expiresAt}>
                    {checkoutDate(attempt.expiresAt)}
                  </time>
                  .
                </p>
              )}
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {order && (
            <Link href={orderHref(order.id)} className={buttonVariants()}>
              View order
            </Link>
          )}
          {url && !pending && (
            <a href={url} className={buttonVariants()}>
              Resume payment
            </a>
          )}
          {!order && (
            <Button
              variant="outline"
              onClick={() => request('refresh')}
              disabled={Boolean(pending)}
            >
              {pending === 'refresh' ? 'Refreshing…' : 'Refresh status'}
            </Button>
          )}
          {canCancel && (
            <Button
              variant="outline"
              onClick={() => request('cancel')}
              disabled={Boolean(pending)}
            >
              {pending === 'cancel' ? 'Cancelling…' : 'Cancel checkout'}
            </Button>
          )}
          {(order || ['cancelled', 'expired', 'failed'].includes(status)) && (
            <Link
              href={order ? '/' : `/checkout/${attempt.storeId}`}
              className="text-sm underline"
            >
              {order ? 'Continue shopping' : 'Back to Store checkout'}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
