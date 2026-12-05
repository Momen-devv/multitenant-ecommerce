import Link from 'next/link';
import type { ReactNode } from 'react';
import type { PlanPrice, PublicPlan } from '@/lib/api/contracts';
import { formatPrice } from '@/storefront/product-display';

export function recurringPrice(price: PlanPrice) {
  return `${formatPrice(price.amount, price.currency)} / ${price.interval}`;
}

function planFieldLabel(key: string) {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function PlanCards({
  plans,
  missing,
  planAction,
  priceAction,
}: {
  plans: PublicPlan[];
  missing?: boolean;
  planAction?: (plan: PublicPlan) => ReactNode;
  priceAction?: (plan: PublicPlan, price: PlanPrice) => ReactNode;
}) {
  if (!plans.length) {
    return (
      <p role="status" className="rounded-xl border bg-white p-5 text-sm">
        {missing
          ? 'This plan is no longer available.'
          : 'No plans are currently available.'}
      </p>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {plans.map((plan) => {
        const features = Object.keys(plan.features).filter(
          (key) => plan.features[key],
        );
        const limits = Object.entries(plan.limits);

        return (
          <article
            key={plan.id}
            className="flex flex-col gap-5 rounded-xl bg-white p-5 ring-1 ring-black/10 sm:p-6"
          >
            <header className="space-y-1">
              <h2 className="text-xl font-semibold">{plan.name}</h2>
              {plan.description && (
                <p className="text-sm text-gray-600">{plan.description}</p>
              )}
            </header>
            {plan.prices.length ? (
              <ul className="divide-y divide-gray-200 rounded-lg border border-gray-200">
                {plan.prices.map((price) => (
                  <li
                    key={price.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                  >
                    <span className="font-semibold tabular-nums">
                      {recurringPrice(price)}
                    </span>
                    {priceAction?.(plan, price)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-600">
                No prices are currently available.
              </p>
            )}
            {(features.length > 0 || limits.length > 0) && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                {features.map((key) => (
                  <li key={`feature-${key}`}>{planFieldLabel(key)}</li>
                ))}
                {limits.map(([key, value]) => (
                  <li key={`limit-${key}`}>
                    {planFieldLabel(key)} · {value.toLocaleString('en-US')}
                  </li>
                ))}
              </ul>
            )}
            {planAction && <div className="mt-auto">{planAction(plan)}</div>}
          </article>
        );
      })}
    </div>
  );
}

export function PlanNavigation({
  path,
  reset,
  nextCursor,
}: {
  path: '/pricing' | '/manage/billing';
  reset: boolean;
  nextCursor?: string | null;
}) {
  if (!reset && !nextCursor) return null;

  return (
    <nav aria-label="Plan navigation" className="mt-5 flex flex-wrap gap-5">
      {reset && (
        <Link
          href={path}
          prefetch={false}
          className="text-sm font-medium underline"
        >
          All plans
        </Link>
      )}
      {nextCursor && (
        <Link
          href={{ pathname: path, query: { cursor: nextCursor } }}
          prefetch={false}
          className="text-sm font-medium underline"
        >
          More plans
        </Link>
      )}
    </nav>
  );
}
