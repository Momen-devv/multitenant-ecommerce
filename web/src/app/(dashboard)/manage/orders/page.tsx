import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { checkoutDate, statusLabel } from '@/checkout/api';
import { DashboardShell } from '@/dashboard/shell';
import { buttonVariants } from '@/dashboard/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { orderData } from '@/orders/api';
import {
  storeOrderHref,
  storeOrdersEndpoint,
  storeOrdersPath,
} from '@/orders/store-api';
import { formatPrice } from '@/storefront/product-display';

export const metadata: Metadata = { title: 'Store orders' };

const cell = 'px-4 py-3 sm:px-6';

export default async function StoreOrdersPage({
  searchParams,
}: PageProps<'/manage/orders'>) {
  const access = await requireDashboardAccess(storeOrdersPath, searchParams);
  const { store } = access;
  if (!store || !access.canViewStoreOrders) return notFound();
  const { storeId, storeName } = store;
  const query = await searchParams;
  const cursor = typeof query.cursor === 'string' ? query.cursor : undefined;
  const api = await getServerApi();
  const { body } = await api
    .request(storeOrdersEndpoint, 'get', {
      query: { cursor },
      headers: { 'x-expected-store-id': storeId },
    })
    .catch((error: unknown) => {
      if (error instanceof ApiError) {
        if ([401, 403, 404].includes(error.status)) notFound();
        if (error.code === 'ACTIVE_STORE_CHANGED') redirect('/manage');
        if (cursor && error.status === 400) redirect(storeOrdersPath);
      }
      throw error;
    });
  const { items, pageInfo } = orderData(body);
  const nextCursor = pageInfo.hasNextPage && pageInfo.nextCursor;

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Store orders</h1>
      <p className="mt-1 text-sm text-gray-600">{storeName}</p>
      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {items.length ? (
          <div className="overflow-x-auto">
            <Table className="text-left text-sm">
              <TableHeader className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <TableRow>
                  {['Order', 'Placed', 'Fulfillment', 'Payment', 'Total'].map(
                    (heading) => (
                      <TableCell
                        key={heading}
                        isHeader
                        scope="col"
                        className={cell}
                      >
                        {heading}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {items.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell isHeader scope="row" className={cell}>
                      <Link
                        href={storeOrderHref(order.id)}
                        prefetch={false}
                        className="font-medium text-brand-600 hover:underline"
                      >
                        {order.id}
                      </Link>
                    </TableCell>
                    <TableCell className={cell}>
                      <time dateTime={order.createdAt}>
                        {checkoutDate(order.createdAt)}
                      </time>
                    </TableCell>
                    <TableCell className={cell}>
                      {statusLabel(order.status)}
                    </TableCell>
                    <TableCell className={cell}>
                      {statusLabel(order.paymentStatus)}
                    </TableCell>
                    <TableCell className={cell}>
                      {formatPrice(order.total, order.currency)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="p-6 text-sm text-gray-600">No orders to show.</p>
        )}
        {(cursor || nextCursor) && (
          <nav
            aria-label="Order pages"
            className="flex justify-end gap-2 border-t border-gray-200 p-4"
          >
            {cursor && (
              <Link
                href={storeOrdersPath}
                prefetch={false}
                className={buttonVariants({ variant: 'outline' })}
              >
                Latest orders
              </Link>
            )}
            {nextCursor && (
              <Link
                href={{
                  pathname: storeOrdersPath,
                  query: { cursor: nextCursor },
                }}
                prefetch={false}
                className={buttonVariants({ variant: 'outline' })}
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
