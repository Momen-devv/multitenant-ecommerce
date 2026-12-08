'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import {
  attemptHref,
  checkoutData,
  checkoutDate,
  checkoutError,
  paymentLink,
  quoteEndpoint,
  startCheckoutEndpoint,
  type CheckoutQuote,
  type PaymentMethod,
} from '@/checkout/api';
import {
  CheckoutPaymentMethods,
  type CheckoutOptions,
} from '@/checkout/payment-methods';
import { PurchaseSummary } from '@/checkout/purchase-summary';
import { api, ApiError } from '@/lib/api/client';
import { Button } from '@/storefront/ui/button';
import { AddressDetails, type SavedAddress } from './address-details';
import { AddressForm } from './address-form';
import { withAddress } from './links';

export function CheckoutAddresses({
  addresses,
  storeId,
  options,
  version,
}: {
  addresses: SavedAddress[];
  storeId: string;
  options: CheckoutOptions;
  version: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [adding, setAdding] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>();
  const [couponCode, setCouponCode] = useState('');
  const [quote, setQuote] = useState<CheckoutQuote>();
  const [expiredQuoteId, setExpiredQuoteId] = useState<string>();
  const [pending, setPending] = useState<'quote' | 'start'>();
  const [retry, setRetry] = useState(false);
  const [refreshRequired, setRefreshRequired] = useState(false);
  const [error, setError] = useState<string>();
  const submitting = useRef(false);
  const submission = useRef<{ quoteId: string; key: string }>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const reviewRef = useRef<HTMLHeadingElement>(null);
  const requestedId = search.get('addressId');
  const selected =
    addresses.find(({ id }) => id === requestedId) ??
    addresses.find(({ isDefault }) => isDefault) ??
    addresses[0];
  const manageLink = withAddress(
    `/account/addresses?checkout=${storeId}`,
    selected?.id,
  );
  const methods =
    options.checkoutAvailable &&
    selected &&
    options.deliveryCountries.includes(selected.countryCode.toUpperCase())
      ? options.paymentMethods
      : [];
  const method =
    paymentMethod && methods.includes(paymentMethod)
      ? paymentMethod
      : methods.length === 1
        ? methods[0]
        : undefined;
  const expired = quote?.id === expiredQuoteId && quote !== undefined;
  const busy = Boolean(pending) || refreshing;

  useEffect(() => {
    if (!quote) return;
    reviewRef.current?.focus();
    const timer = window.setTimeout(
      () => setExpiredQuoteId(quote.id),
      Math.max(0, Date.parse(quote.expiresAt) - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [quote]);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  function selectAddress(id: string) {
    const query = new URLSearchParams(window.location.search);
    query.set('addressId', id);
    window.history.replaceState(null, '', `${pathname}?${query}`);
  }

  function resetQuote() {
    submission.current = null;
    setRetry(false);
    setQuote(undefined);
    setError(undefined);
  }

  function refreshCheckout() {
    resetQuote();
    setRefreshRequired(false);
    startTransition(() => router.refresh());
  }

  async function requestQuote() {
    if (!selected || !method || busy || submitting.current) return;
    submitting.current = true;
    setPending('quote');
    setError(undefined);
    try {
      const { body } = await api.request(quoteEndpoint, 'post', {
        params: { storeId },
        body: {
          addressId: selected.id,
          paymentMethod: method,
          version,
          couponCode: couponCode.trim() || undefined,
        },
      });
      setQuote(checkoutData(body));
    } catch (error) {
      setError(checkoutError(error, 'Could not get a quote. Try again.'));
      setRefreshRequired(
        error instanceof ApiError && [404, 409].includes(error.status),
      );
    } finally {
      submitting.current = false;
      setPending(undefined);
    }
  }

  async function confirmQuote() {
    if (!quote || busy || submitting.current || (expired && !retry)) return;
    const request = (submission.current ??= {
      quoteId: quote.id,
      key: crypto.randomUUID(),
    });
    submitting.current = true;
    setPending('start');
    setError(undefined);
    try {
      const { body } = await api.request(startCheckoutEndpoint, 'post', {
        params: { storeId },
        headers: { 'Idempotency-Key': request.key },
        body: { quoteId: request.quoteId },
      });
      const result = checkoutData(body);
      const url = paymentLink(result.paymentUrl);
      if (url) window.location.assign(url);
      else router.replace(attemptHref(result.attemptId));
    } catch (error) {
      submitting.current = false;
      setPending(undefined);
      if (
        error instanceof ApiError &&
        [400, 403, 404, 409, 422].includes(error.status)
      ) {
        resetQuote();
        setRefreshRequired([404, 409].includes(error.status));
      } else {
        setRetry(true);
      }
      setError(
        checkoutError(
          error,
          'We could not confirm the result. Retry the same submission or check your checkout activity.',
        ),
      );
    }
  }

  const errorMessage = error && (
    <p
      ref={errorRef}
      role="alert"
      tabIndex={-1}
      className="text-sm text-destructive"
    >
      {error}
    </p>
  );

  if (quote) {
    return (
      <section
        aria-labelledby="quote-heading"
        aria-busy={busy}
        className="space-y-4 rounded-lg border border-border p-4"
      >
        <h2
          id="quote-heading"
          ref={reviewRef}
          tabIndex={-1}
          className="text-lg font-semibold"
        >
          Review your quote
        </h2>
        <PurchaseSummary purchase={quote} />
        <p role="status" className="text-sm text-muted-foreground">
          {expired ? (
            'This quote has expired.'
          ) : (
            <>
              Quote expires{' '}
              <time dateTime={quote.expiresAt}>
                {checkoutDate(quote.expiresAt)}
              </time>
              .
            </>
          )}
        </p>
        {errorMessage}
        <div className="flex flex-wrap items-center gap-3">
          {expired && !retry ? (
            <Button type="button" onClick={refreshCheckout} disabled={busy}>
              Get a new quote
            </Button>
          ) : (
            <Button type="button" onClick={confirmQuote} disabled={busy}>
              {pending === 'start'
                ? 'Submitting…'
                : retry
                  ? 'Retry submission'
                  : quote.paymentMethod === 'online'
                    ? 'Continue to Stripe'
                    : 'Place Order'}
            </Button>
          )}
          {!retry && !expired && (
            <Button
              type="button"
              variant="outline"
              onClick={resetQuote}
              disabled={busy}
            >
              Edit checkout details
            </Button>
          )}
          {!retry && !expired && quote.couponCode && (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              onClick={() => {
                setCouponCode('');
                resetQuote();
              }}
            >
              Remove coupon
            </Button>
          )}
          {retry && (
            <Link href="/account/checkouts" className="text-sm underline">
              View checkout activity
            </Link>
          )}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="space-y-4" aria-busy={refreshing}>
        <fieldset className="space-y-3" disabled={adding || busy}>
          <legend className="mb-3 text-lg font-semibold">
            Delivery address
          </legend>
          {addresses.length ? (
            addresses.map((address) => (
              <label
                key={address.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4 has-checked:border-foreground"
              >
                <input
                  type="radio"
                  name="addressId"
                  value={address.id}
                  checked={address.id === selected?.id}
                  onChange={() => selectAddress(address.id)}
                  className="mt-1 accent-foreground"
                />
                <AddressDetails address={address} />
              </label>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              Add an address for this delivery.
            </p>
          )}
        </fieldset>
        <div className="flex flex-wrap items-center gap-4">
          <Button
            type="button"
            variant="outline"
            disabled={adding || busy}
            onClick={() => setAdding(true)}
          >
            Add address
          </Button>
          {!adding && !busy && (
            <Link
              href={manageLink}
              className="text-sm font-medium hover:underline"
            >
              Manage saved addresses
            </Link>
          )}
        </div>
        {adding && (
          <AddressForm
            onCancel={() => setAdding(false)}
            onSaved={({ id }) => {
              selectAddress(id);
              setAdding(false);
              startTransition(() => router.refresh());
            }}
          />
        )}
      </section>
      <CheckoutPaymentMethods
        options={options}
        countryCode={selected?.countryCode}
        methods={methods}
        value={method}
        disabled={adding || busy}
        onChange={setPaymentMethod}
      />
      <div className="space-y-2">
        <label htmlFor="checkout-coupon" className="block text-sm font-medium">
          Coupon code <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id="checkout-coupon"
          className="w-full max-w-xs rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={couponCode}
          maxLength={32}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          disabled={adding || busy}
          onChange={(event) => {
            setCouponCode(event.target.value);
            if (!refreshRequired) setError(undefined);
          }}
        />
      </div>
      {errorMessage}
      {refreshRequired ? (
        <Button
          type="button"
          onClick={refreshCheckout}
          disabled={adding || busy}
        >
          Refresh checkout
        </Button>
      ) : (
        <Button
          type="button"
          onClick={requestQuote}
          disabled={adding || busy || !method}
        >
          {pending === 'quote' ? 'Getting quote…' : 'Review quote'}
        </Button>
      )}
    </div>
  );
}
