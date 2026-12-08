'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { checkoutError, paymentLink } from '@/checkout/api';
import { Button } from '@/dashboard/ui/button';
import { api, ApiError } from '@/lib/api/client';
import type { PublicPlan } from '@/lib/api/contracts';
import { PlanCards, PlanNavigation, recurringPrice } from './plan-cards';

export function BillingActions({
  catalog,
}: {
  catalog?: {
    plans: PublicPlan[];
    reset: boolean;
    missing?: boolean;
    nextCursor?: string | null;
  };
}) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [pending, setPending] = useState<string>();
  const [error, setError] = useState<string>();
  const inFlight = useRef(false);
  const checkoutKeys = useRef(new Map<string, string>());
  const busy = Boolean(pending) || refreshing;

  async function openBilling(planPriceId?: string) {
    if (busy || inFlight.current) return;
    inFlight.current = true;
    setPending(planPriceId ?? 'portal');
    setError(undefined);

    try {
      const returnUrl = new URL('/manage/billing', window.location.origin);
      let url: string;
      if (planPriceId) {
        const key =
          checkoutKeys.current.get(planPriceId) ?? crypto.randomUUID();
        checkoutKeys.current.set(planPriceId, key);
        const { body } = await api.request(
          '/api/v1/subscriptions/checkout',
          'post',
          {
            headers: { 'Idempotency-Key': key },
            body: {
              planPriceId,
              successUrl: `${returnUrl.href}?checkout=success`,
              cancelUrl: `${returnUrl.href}?checkout=canceled`,
            },
          },
        );
        url = body.data.url;
      } else {
        const { body } = await api.request(
          '/api/v1/subscriptions/portal',
          'post',
          {
            body: { returnUrl: `${returnUrl.href}?portal=return` },
          },
        );
        url = body.data.url;
      }
      const destination = paymentLink(url);
      if (!destination) throw new Error('Invalid billing redirect URL');
      window.location.assign(destination);
    } catch (error) {
      inFlight.current = false;
      setPending(undefined);
      setError(
        !planPriceId && error instanceof ApiError && error.status === 404
          ? 'The billing portal is unavailable for this Store.'
          : checkoutError(error, 'Could not open Stripe. Try again.'),
      );
      if (error instanceof ApiError && error.status === 409) {
        startTransition(() => router.refresh());
      }
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button disabled={busy} onClick={() => openBilling()}>
          {pending === 'portal' ? 'Opening portal…' : 'Open billing portal'}
        </Button>
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => {
            setError(undefined);
            startTransition(() => router.refresh());
          }}
        >
          {refreshing ? 'Refreshing…' : 'Refresh subscription'}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {catalog && (
        <section aria-label="Available plans" className="mt-8">
          <PlanCards
            plans={catalog.plans}
            missing={catalog.missing}
            priceAction={(plan, price) => (
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                aria-label={`Choose ${plan.name} at ${recurringPrice(price)}`}
                onClick={() => openBilling(price.id)}
              >
                {pending === price.id ? 'Opening…' : 'Choose price'}
              </Button>
            )}
          />
          <PlanNavigation
            path="/manage/billing"
            reset={catalog.reset}
            nextCursor={catalog.nextCursor}
          />
        </section>
      )}
    </>
  );
}
