'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { checkoutDate, checkoutError, statusLabel } from '@/checkout/api';
import { PurchaseSummary } from '@/checkout/purchase-summary';
import { Button } from '@/dashboard/ui/button';
import { Field, FieldLabel } from '@/dashboard/ui/field';
import { Input } from '@/dashboard/ui/input';
import { api, ApiError } from '@/lib/api/client';
import { formatPrice } from '@/storefront/product-display';
import {
  storeOrderActions,
  storeOrderData,
  storeOrderEndpoint,
  storeOrdersPath,
  type StoreOrder,
  type StoreOrderAction,
  type StoreOrderCommand,
} from './store-api';

export function StoreOrderDetails({
  initial,
  storeName,
}: {
  initial: StoreOrder;
  storeName: string;
}) {
  const [order, setOrder] = useState<StoreOrder | null>(initial);
  const [action, setAction] = useState<StoreOrderAction>();
  const [retry, setRetry] = useState<StoreOrderCommand>();
  const [busy, setBusy] = useState(false);
  const [refreshRequired, setRefreshRequired] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const inFlight = useRef(false);
  const params = { orderId: initial.id };
  const storeHeader = { 'x-expected-store-id': initial.storeId };

  function showError(error: unknown, fallback: string) {
    if (error instanceof ApiError) {
      if ([401, 403, 404].includes(error.status)) {
        setOrder(null);
        setError('This order is unavailable.');
        return;
      }
      if (error.code === 'ACTIVE_STORE_CHANGED') {
        setOrder(null);
        setError(error.message);
        return;
      }
    }
    setError(checkoutError(error, fallback));
  }

  async function refresh() {
    const { body } = await api.request(storeOrderEndpoint, 'get', {
      params,
      headers: storeHeader,
    });
    setOrder(storeOrderData(body, initial.storeId));
    setRefreshRequired(false);
    setAction(undefined);
  }

  async function request(command?: StoreOrderCommand) {
    if (!order || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      if (!command) {
        await refresh();
        setFeedback('Order status refreshed.');
        return;
      }
      const { body } = await api.request(
        `${storeOrderEndpoint}/${command.action}`,
        'post',
        {
          params,
          body: command.body,
          headers: { ...storeHeader, 'Idempotency-Key': command.key },
        },
      );
      setOrder(storeOrderData(body, initial.storeId));
      setRetry(undefined);
      setAction(undefined);
      setFeedback(
        command.action === 'refund/retry'
          ? 'Refund retry queued.'
          : 'Order updated.',
      );
    } catch (error) {
      if (
        command &&
        error instanceof ApiError &&
        error.status === 409 &&
        error.code !== 'ACTIVE_STORE_CHANGED'
      ) {
        setRetry(undefined);
        setRefreshRequired(true);
        try {
          await refresh();
          setError(
            error.code === 'STALE_VERSION'
              ? 'This order changed. Review the latest status before submitting another action.'
              : error.message,
          );
        } catch (refreshError) {
          showError(
            refreshError,
            'Refresh the order before submitting another action.',
          );
        }
      } else if (
        command &&
        (!(error instanceof ApiError) ||
          error.status >= 500 ||
          [408, 429].includes(error.status))
      ) {
        setRetry(command);
        showError(
          error,
          'Could not confirm the update. Retry the same request.',
        );
      } else {
        setRetry(undefined);
        showError(error, 'Could not refresh the order. Try again.');
      }
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!order || !action || retry || refreshRequired || inFlight.current)
      return;
    if (!order.allowedActions.includes(action)) return;

    const fields = new FormData(event.currentTarget);
    const { version } = order;
    const key = crypto.randomUUID();
    switch (action) {
      case 'ship': {
        const carrier = String(fields.get('carrier') ?? '').trim();
        const trackingNumber = String(
          fields.get('trackingNumber') ?? '',
        ).trim();
        if (Boolean(carrier) !== Boolean(trackingNumber)) {
          setError(
            'Enter both carrier and tracking number, or leave both blank.',
          );
          return;
        }
        return request({
          action,
          key,
          body: {
            version,
            carrier: carrier || undefined,
            trackingNumber: trackingNumber || undefined,
          },
        });
      }
      case 'cancel':
      case 'return-to-store': {
        const reason = String(fields.get('reason') ?? '').trim();
        if (!reason) {
          setError('Enter a reason.');
          return;
        }
        if (action === 'cancel')
          return request({ action, key, body: { version, reason } });
        if (fields.has('itemsReceived')) {
          return request({
            action,
            key,
            body: { version, reason, itemsReceived: true },
          });
        }
        return;
      }
      case 'deliver':
        if (order.paymentMethod !== 'cash_on_delivery') {
          return request({ action, key, body: { version } });
        }
        if (fields.has('cashCollected')) {
          return request({
            action,
            key,
            body: { version, cashCollected: true },
          });
        }
        return;
      default:
        return request({ action, key, body: { version } });
    }
  }

  const actions = (Object.keys(storeOrderActions) as StoreOrderAction[]).filter(
    (action) => order?.allowedActions.includes(action),
  );

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      <Link
        href={storeOrdersPath}
        prefetch={false}
        className="text-sm font-medium text-brand-600 hover:underline"
      >
        All store orders
      </Link>
      <div>
        <h1 className="text-2xl font-semibold">Order details</h1>
        <p className="mt-1 text-sm text-gray-600">{storeName}</p>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {feedback && (
        <p role="status" className="text-sm text-gray-700">
          {feedback}
        </p>
      )}
      {order && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="wrap-break-word font-semibold">Order {order.id}</h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-gray-600">Fulfillment</dt>
                <dd className="font-medium">{statusLabel(order.status)}</dd>
              </div>
              <div>
                <dt className="text-gray-600">Payment</dt>
                <dd className="font-medium">
                  {statusLabel(order.paymentStatus)}
                </dd>
              </div>
              {order.refundedAmount > 0 && (
                <div>
                  <dt className="text-gray-600">Refunded</dt>
                  <dd>{formatPrice(order.refundedAmount, order.currency)}</dd>
                </div>
              )}
              {typeof order.carrier === 'string' && (
                <div className="wrap-break-word">
                  <dt className="text-gray-600">Carrier</dt>
                  <dd>{order.carrier}</dd>
                </div>
              )}
              {typeof order.trackingNumber === 'string' && (
                <div className="wrap-break-word">
                  <dt className="text-gray-600">Tracking number</dt>
                  <dd>{order.trackingNumber}</dd>
                </div>
              )}
            </dl>
            {order.paymentReviewRequired && (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                Payment review required.
              </p>
            )}
            <PurchaseSummary purchase={order} />
          </div>
          <div className="space-y-5">
            <section
              className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5"
              aria-busy={busy}
            >
              <h2 className="font-semibold">Order actions</h2>
              {retry ? (
                <>
                  <p className="text-sm text-gray-600">
                    The retry will use the original order version and details.
                  </p>
                  <Button disabled={busy} onClick={() => request(retry)}>
                    {busy ? 'Submitting…' : 'Retry request'}
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {actions.map((available) => (
                      <Button
                        key={available}
                        variant={action === available ? 'default' : 'outline'}
                        aria-pressed={action === available}
                        disabled={busy || refreshRequired}
                        onClick={() => {
                          setAction(available);
                          setError('');
                          setFeedback('');
                        }}
                      >
                        {storeOrderActions[available]}
                      </Button>
                    ))}
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() => request()}
                    >
                      Refresh status
                    </Button>
                  </div>
                  {!actions.length && (
                    <p className="text-sm text-gray-600">
                      No actions available.
                    </p>
                  )}
                  {action && actions.includes(action) && !refreshRequired && (
                    <form
                      key={action}
                      onSubmit={submit}
                      className="border-t border-gray-200 pt-4"
                    >
                      <fieldset disabled={busy} className="space-y-3">
                        <legend className="mb-3 text-sm font-medium">
                          {storeOrderActions[action]}
                        </legend>
                        {action === 'ship' && (
                          <>
                            <p className="text-sm text-gray-600">
                              Carrier and tracking number are optional as a
                              pair.
                            </p>
                            <Field>
                              <FieldLabel>Carrier</FieldLabel>
                              <Input name="carrier" maxLength={100} />
                            </Field>
                            <Field>
                              <FieldLabel>Tracking number</FieldLabel>
                              <Input name="trackingNumber" maxLength={200} />
                            </Field>
                          </>
                        )}
                        {(action === 'cancel' ||
                          action === 'return-to-store') && (
                          <Field>
                            <FieldLabel>
                              {action === 'cancel'
                                ? 'Cancellation reason'
                                : 'Return reason'}
                            </FieldLabel>
                            <Input name="reason" required maxLength={500} />
                          </Field>
                        )}
                        {action === 'return-to-store' && (
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              name="itemsReceived"
                              required
                            />
                            All items were received back at the store
                          </label>
                        )}
                        {action === 'deliver' &&
                          order.paymentMethod === 'cash_on_delivery' && (
                            <label className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                name="cashCollected"
                                required
                              />
                              Cash was collected
                            </label>
                          )}
                        <Button
                          type="submit"
                          variant={
                            action === 'cancel' ? 'destructive' : 'default'
                          }
                        >
                          {busy ? 'Submitting…' : 'Confirm'}
                        </Button>
                      </fieldset>
                    </form>
                  )}
                </>
              )}
            </section>
            <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-5">
              <h2 className="font-semibold">Status timeline</h2>
              <ol className="divide-y divide-gray-100 text-sm">
                {order.timeline.map((event) => (
                  <li key={event.id} className="space-y-1 py-2">
                    <p className="font-medium">{statusLabel(event.kind)}</p>
                    <time dateTime={event.createdAt} className="text-gray-600">
                      {checkoutDate(event.createdAt)}
                    </time>
                    {typeof event.reason === 'string' && (
                      <p className="wrap-break-word">{event.reason}</p>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      )}
    </section>
  );
}
