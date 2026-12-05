import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import {
  attemptEndpoint,
  attemptHref,
  attemptsEndpoint,
  checkoutData,
  checkoutDate,
  statusLabel,
} from '@/checkout/api';
import { AttemptDetails } from '@/checkout/attempt-details';
import { DashboardShell } from '@/dashboard/shell';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { formatPrice } from '@/storefront/product-display';

const path = '/account/checkouts';
export const metadata: Metadata = { title: 'Checkout activity' };

export default async function CheckoutsPage({
  searchParams,
}: PageProps<'/account/checkouts'>) {
  const access = await requireDashboardAccess(path, searchParams);
  const query = await searchParams;
  const api = await getServerApi();

  if (query.attemptId !== undefined) {
    const attemptId = query.attemptId;
    if (
      typeof attemptId !== 'string' ||
      !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(
        attemptId,
      )
    )
      notFound();
    const { body } = await api
      .request(attemptEndpoint, 'get', { params: { attemptId } })
      .catch((error: unknown) => {
        if (error instanceof ApiError && [400, 404].includes(error.status))
          notFound();
        throw error;
      });
    return (
      <DashboardShell access={access}>
        <AttemptDetails
          key={attemptId}
          initial={checkoutData(body)}
          stripeReturn={
            query.return === 'payment' || query.return === 'cancel'
              ? query.return
              : undefined
          }
        />
      </DashboardShell>
    );
  }

  const cursor = typeof query.cursor === 'string' ? query.cursor : undefined;
  const { body } = await api
    .request(attemptsEndpoint, 'get', { query: { cursor } })
    .catch((error: unknown) => {
      if (cursor && error instanceof ApiError && error.status === 400)
        redirect(path);
      throw error;
    });
  const { items, pageInfo } = checkoutData(body);
  return (
    <DashboardShell access={access}>
      <section className="mx-auto max-w-3xl space-y-5">
        <h1 className="text-2xl font-semibold">Checkout activity</h1>
        {items.length ? (
          <ul className="divide-y divide-border rounded-lg border border-border bg-white">
            {items.map((attempt) => (
              <li key={attempt.attemptId}>
                <Link
                  href={attemptHref(attempt.attemptId)}
                  prefetch={false}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-4 hover:bg-gray-50"
                >
                  <div>
                    <p className="font-semibold">{attempt.storeName}</p>
                    <time
                      dateTime={attempt.createdAt}
                      className="text-sm text-gray-600"
                    >
                      {checkoutDate(attempt.createdAt)}
                    </time>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatPrice(attempt.total, attempt.currency)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {statusLabel(attempt.status)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-600">No checkout attempts to show.</p>
        )}
        <nav
          aria-label="Checkout pages"
          className="flex flex-wrap gap-4 text-sm"
        >
          {cursor && (
            <Link href={path} className="underline">
              Latest checkouts
            </Link>
          )}
          {pageInfo.nextCursor && (
            <Link
              href={`${path}?cursor=${encodeURIComponent(pageInfo.nextCursor)}`}
              className="underline"
            >
              Older checkouts
            </Link>
          )}
        </nav>
      </section>
    </DashboardShell>
  );
}
