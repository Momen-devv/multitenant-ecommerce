import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { checkoutDate, statusLabel } from '@/checkout/api';
import { DashboardShell } from '@/dashboard/shell';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { orderData, orderHref, ordersEndpoint, ordersPath } from '@/orders/api';
import { formatPrice } from '@/storefront/product-display';

export const metadata: Metadata = { title: 'Order history' };

export default async function OrdersPage({
  searchParams,
}: PageProps<'/account/orders'>) {
  const access = await requireDashboardAccess(ordersPath, searchParams);
  const query = await searchParams;
  const cursor = typeof query.cursor === 'string' ? query.cursor : undefined;
  const api = await getServerApi();
  const { body } = await api
    .request(ordersEndpoint, 'get', { query: { cursor } })
    .catch((error: unknown) => {
      if (
        cursor !== undefined &&
        error instanceof ApiError &&
        error.status === 400
      ) {
        redirect(ordersPath);
      }
      throw error;
    });
  const { items, pageInfo } = orderData(body);

  return (
    <DashboardShell access={access}>
      <section className="mx-auto max-w-3xl space-y-5">
        <h1 className="text-2xl font-semibold">Order history</h1>
        {items.length ? (
          <ul className="divide-y divide-border rounded-lg border border-border bg-white">
            {items.map((order) => (
              <li key={order.id}>
                <Link
                  href={orderHref(order.id)}
                  prefetch={false}
                  className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 p-4 hover:bg-gray-50"
                >
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {checkoutDate(order.createdAt)}
                    </p>
                    <p className="wrap-break-word text-sm text-gray-600">
                      Order {order.id}
                    </p>
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold">
                      {formatPrice(order.total, order.currency)}
                    </p>
                    <p>Fulfillment · {statusLabel(order.status)}</p>
                    <p>Payment · {statusLabel(order.paymentStatus)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-600">No orders to show.</p>
        )}
        {(cursor || pageInfo.nextCursor) && (
          <nav
            aria-label="Order pages"
            className="flex flex-wrap gap-4 text-sm"
          >
            {cursor && (
              <Link href={ordersPath} className="underline">
                Latest orders
              </Link>
            )}
            {pageInfo.nextCursor && (
              <Link
                href={`${ordersPath}?cursor=${encodeURIComponent(pageInfo.nextCursor)}`}
                prefetch={false}
                className="underline"
              >
                Older orders
              </Link>
            )}
          </nav>
        )}
      </section>
    </DashboardShell>
  );
}
