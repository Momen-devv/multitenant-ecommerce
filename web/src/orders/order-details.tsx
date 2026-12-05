'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { checkoutDate, statusLabel } from '@/checkout/api';
import { PurchaseSummary } from '@/checkout/purchase-summary';
import { Button } from '@/dashboard/ui/button';
import { api, ApiError } from '@/lib/api/client';
import { formatPrice } from '@/storefront/product-display';
import {
  cancelOrderEndpoint,
  orderData,
  orderEndpoint,
  ordersPath,
  type ShopperOrder,
} from './api';

export function OrderDetails({ initial }: { initial: ShopperOrder }) {
  const [order, setOrder] = useState<ShopperOrder | null>(initial);
  const [pending, setPending] = useState<'refresh' | 'cancel'>();
  const [error, setError] = useState<string>();
  const [refreshRequired, setRefreshRequired] = useState(false);
  const inFlight = useRef(false);
  const cancellation = useRef<{ version: number; key: string }>(null);

  function showError(error: unknown, fallback: string) {
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
      setOrder(null);
      setError('This order is unavailable.');
      return;
    }
    setError(
      error instanceof ApiError && error.status < 500
        ? error.message
        : fallback,
    );
  }

  async function request(action: 'refresh' | 'cancel') {
    if (!order || inFlight.current) return;
    if (action === 'cancel') {
      if (refreshRequired || !order.allowedActions.includes('cancel')) return;
      if (!window.confirm('Cancel this order?')) return;
    }

    inFlight.current = true;
    setPending(action);
    setError(undefined);
    const params = { orderId: order.id };

    async function refresh() {
      const { body } = await api.request(orderEndpoint, 'get', { params });
      setOrder(orderData(body));
      setRefreshRequired(false);
    }

    try {
      if (action === 'refresh') {
        await refresh();
        return;
      }

      const { version } = order;
      if (cancellation.current?.version !== version) {
        cancellation.current = { version, key: crypto.randomUUID() };
      }
      const { body } = await api.request(cancelOrderEndpoint, 'post', {
        params,
        body: { version },
        headers: { 'Idempotency-Key': cancellation.current.key },
      });
      setOrder(orderData(body));
      cancellation.current = null;
    } catch (error) {
      if (
        action === 'cancel' &&
        error instanceof ApiError &&
        error.status === 409
      ) {
        if (error.code === 'IDEMPOTENCY_CONFLICT') cancellation.current = null;
        setRefreshRequired(true);
        try {
          await refresh();
          setError(
            error.code === 'STALE_VERSION'
              ? 'This order changed. Review the updated status before trying again.'
              : error.message,
          );
        } catch (refreshError) {
          showError(
            refreshError,
            'Refresh the order status before trying again.',
          );
        }
      } else {
        showError(
          error,
          action === 'cancel'
            ? 'Could not confirm cancellation. Try again or refresh the status.'
            : 'Could not refresh the order status. Try again.',
        );
      }
    } finally {
      inFlight.current = false;
      setPending(undefined);
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-5">
      <Link href={ordersPath} className="text-sm underline">
        All orders
      </Link>
      <h1 className="text-2xl font-semibold">Order details</h1>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {order && (
        <div className="space-y-4 rounded-lg border border-border bg-white p-5">
          <div>
            <h2 className="wrap-break-word font-semibold">Order {order.id}</h2>
            <time dateTime={order.createdAt} className="text-sm text-gray-600">
              {checkoutDate(order.createdAt)}
            </time>
          </div>
          <div role="status" className="space-y-1 text-sm">
            <p>Fulfillment · {statusLabel(order.status)}</p>
            <p>Payment · {statusLabel(order.paymentStatus)}</p>
            {order.paymentReviewRequired && (
              <p>This payment is under review.</p>
            )}
            {order.refundedAmount > 0 && (
              <p>
                Refunded · {formatPrice(order.refundedAmount, order.currency)}
              </p>
            )}
          </div>
          <PurchaseSummary purchase={order} />
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => request('refresh')}
              disabled={Boolean(pending)}
            >
              {pending === 'refresh' ? 'Refreshing…' : 'Refresh status'}
            </Button>
            {order.allowedActions.includes('cancel') && (
              <Button
                variant="destructive"
                onClick={() => request('cancel')}
                disabled={Boolean(pending) || refreshRequired}
              >
                {pending === 'cancel' ? 'Cancelling…' : 'Cancel order'}
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
