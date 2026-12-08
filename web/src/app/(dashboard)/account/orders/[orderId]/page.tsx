import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { orderData, orderEndpoint, orderHref } from '@/orders/api';
import { OrderDetails } from '@/orders/order-details';

export const metadata: Metadata = { title: 'Order details' };

export default async function OrderPage({
  params,
  searchParams,
}: PageProps<'/account/orders/[orderId]'>) {
  const { orderId } = await params;
  if (
    !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(orderId)
  ) {
    notFound();
  }
  const access = await requireDashboardAccess(orderHref(orderId), searchParams);
  const api = await getServerApi();
  const { body } = await api
    .request(orderEndpoint, 'get', { params: { orderId } })
    .catch((error: unknown) => {
      if (error instanceof ApiError && [400, 404].includes(error.status)) {
        notFound();
      }
      throw error;
    });
  const order = orderData(body);

  return (
    <DashboardShell access={access}>
      <OrderDetails key={order.id} initial={order} />
    </DashboardShell>
  );
}
