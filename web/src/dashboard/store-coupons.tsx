'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState, useTransition } from 'react';
import { checkoutDate, checkoutError } from '@/checkout/api';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { formatPrice } from '@/storefront/product-display';
import { Button } from '@/storefront/ui/button';
import { couponsEndpoint, deactivateCouponEndpoint } from './coupons-api';

type Coupon = components['schemas']['StoreCouponDto'];
type CouponPage = components['schemas']['StoreCouponListDto'];

const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm';

export function StoreCoupons({
  storeId,
  storeName,
  page,
  after,
  asOf,
}: {
  storeId: string;
  storeName: string;
  page: CouponPage;
  after?: string;
  asOf: string;
}) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [discountType, setDiscountType] =
    useState<Coupon['discountType']>('percentage');
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState<string>();
  const [feedback, setFeedback] = useState<{
    message: string;
    error?: boolean;
  }>();
  const busy = pending || refreshing;
  const headers = { 'x-expected-store-id': storeId };

  async function createCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const code = String(fields.get('code')).trim().toUpperCase();
    const discount = Number(fields.get('discount'));
    const minimumSubtotal = Math.round(
      Number(fields.get('minimumSubtotal')) * 100,
    );
    const usageLimit = Number(fields.get('usageLimit')) || undefined;
    const expiryField = String(fields.get('expiresAt'));
    const expiry = expiryField ? new Date(expiryField) : undefined;
    if (expiry && !(expiry.getTime() > Date.now())) {
      setFeedback({ message: 'Choose a future expiry date.', error: true });
      return;
    }

    setPending(true);
    setFeedback(undefined);
    try {
      await api.request(couponsEndpoint, 'post', {
        headers,
        body: {
          code,
          discountType,
          discountValue:
            discountType === 'fixed' ? Math.round(discount * 100) : discount,
          minimumSubtotal,
          usageLimit,
          expiresAt: expiry?.toISOString(),
        },
      });
      form.reset();
      setDiscountType('percentage');
      setFeedback({ message: `Coupon ${code} created.` });
      startTransition(() => router.refresh());
    } catch (error) {
      setFeedback({
        message: checkoutError(
          error,
          'Could not create the coupon. Try again.',
        ),
        error: true,
      });
    } finally {
      setPending(false);
    }
  }

  async function deactivateCoupon(coupon: Coupon) {
    if (busy) return;
    setPending(true);
    setFeedback(undefined);
    try {
      await api.request(deactivateCouponEndpoint, 'patch', {
        headers,
        params: { couponId: coupon.id },
      });
      setConfirming(undefined);
      setFeedback({ message: `Coupon ${coupon.code} deactivated.` });
      startTransition(() => router.refresh());
    } catch (error) {
      setFeedback({
        message: checkoutError(
          error,
          'Could not deactivate the coupon. Try again.',
        ),
        error: true,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-2 max-w-4xl space-y-6" aria-busy={busy}>
      <p className="text-sm text-muted-foreground">{storeName}</p>
      {feedback && (
        <p
          role={feedback.error ? 'alert' : 'status'}
          className={feedback.error ? 'text-sm text-destructive' : 'text-sm'}
        >
          {feedback.message}
        </p>
      )}
      <form
        onSubmit={createCoupon}
        className="rounded-xl border bg-background p-5"
      >
        <fieldset disabled={busy} className="space-y-4">
          <legend className="mb-3 text-lg font-semibold">Create coupon</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              <span>Code</span>
              <input
                name="code"
                className={inputClass}
                required
                maxLength={32}
                pattern="[A-Za-z0-9][A-Za-z0-9_\-]{2,31}"
                autoCapitalize="characters"
                autoComplete="off"
                aria-describedby="coupon-code-rules"
              />
              <span
                id="coupon-code-rules"
                className="block text-xs font-normal text-muted-foreground"
              >
                Use 3–32 letters, numbers, hyphens, or underscores. Start with a
                letter or number.
              </span>
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Discount type</span>
              <select
                className={inputClass}
                value={discountType}
                onChange={(event) =>
                  setDiscountType(
                    event.target.value === 'fixed' ? 'fixed' : 'percentage',
                  )
                }
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>
                {discountType === 'percentage'
                  ? 'Discount (%)'
                  : 'Discount (USD)'}
              </span>
              <input
                key={discountType}
                className={inputClass}
                name="discount"
                type="number"
                required
                min={discountType === 'percentage' ? 1 : 0.01}
                max={discountType === 'percentage' ? 100 : 999999.99}
                step={discountType === 'percentage' ? 1 : 0.01}
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Minimum merchandise subtotal (USD)</span>
              <input
                className={inputClass}
                name="minimumSubtotal"
                type="number"
                min={0}
                max={999999.99}
                step={0.01}
                placeholder="Optional"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Total usage limit</span>
              <input
                className={inputClass}
                name="usageLimit"
                type="number"
                min={1}
                max={1000000}
                step={1}
                placeholder="Unlimited if blank"
              />
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Expires at (optional, local time)</span>
              <input
                className={inputClass}
                name="expiresAt"
                type="datetime-local"
              />
            </label>
          </div>
          <Button type="submit">Create coupon</Button>
        </fieldset>
      </form>

      <section aria-labelledby="store-coupons-heading">
        <h2 id="store-coupons-heading" className="mb-3 text-lg font-semibold">
          Store coupons
        </h2>
        {page.items.length ? (
          <ul className="divide-y overflow-hidden rounded-xl border bg-background">
            {page.items.map((coupon) => {
              const status = coupon.deactivatedAt
                ? 'Deactivated'
                : coupon.expiresAt && coupon.expiresAt <= asOf
                  ? 'Expired'
                  : coupon.usageLimit !== null &&
                      coupon.usedCount >= coupon.usageLimit
                    ? 'Usage limit reached'
                    : 'Active';
              return (
                <li
                  key={coupon.id}
                  className="flex flex-wrap items-start justify-between gap-3 p-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-mono text-sm font-semibold">
                      {coupon.code}
                    </h3>
                    <p className="text-sm">
                      {coupon.discountType === 'percentage'
                        ? `${coupon.discountValue}% off`
                        : `${formatPrice(coupon.discountValue, 'usd')} off`}
                      {coupon.minimumSubtotal > 0 &&
                        ` · Minimum ${formatPrice(coupon.minimumSubtotal, 'usd')}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {status} · {coupon.usedCount}
                      {coupon.usageLimit === null
                        ? ''
                        : ` of ${coupon.usageLimit}`}{' '}
                      used
                      {coupon.reservedCount > 0 &&
                        ` · ${coupon.reservedCount} reserved`}
                    </p>
                    {coupon.expiresAt && (
                      <p className="text-sm text-muted-foreground">
                        Expiry{' '}
                        <time dateTime={coupon.expiresAt}>
                          {checkoutDate(coupon.expiresAt)}
                        </time>
                      </p>
                    )}
                  </div>
                  {status === 'Active' &&
                    (confirming === coupon.id ? (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => setConfirming(undefined)}
                        >
                          Keep active
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={busy}
                          onClick={() => deactivateCoupon(coupon)}
                        >
                          Confirm deactivation
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        aria-label={`Deactivate ${coupon.code}`}
                        onClick={() => setConfirming(coupon.id)}
                      >
                        Deactivate
                      </Button>
                    ))}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-xl border bg-background p-4 text-sm">
            {after ? 'No more coupons.' : 'No coupons yet.'}
          </p>
        )}
        {(after || page.nextAfter) && (
          <nav aria-label="Coupon pages" className="mt-4 flex gap-4 text-sm">
            {after && (
              <Link className="underline" href="/manage/coupons">
                First page
              </Link>
            )}
            {page.nextAfter && (
              <Link
                className="underline"
                href={{
                  pathname: '/manage/coupons',
                  query: { after: page.nextAfter },
                }}
              >
                Next page
              </Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
