import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import {
  storeOrderData,
  storeOrderEndpoint,
  storeOrderHref,
} from '@/orders/store-api';
import { StoreOrderDetails } from '@/orders/store-order-details';

export const metadata: Metadata = { title: 'Store order details' };

export default async function StoreOrderPage({
  params,
  searchParams,
}: PageProps<'/manage/orders/[orderId]'>) {
  const { orderId } = await params;
  const access = await requireDashboardAccess(
    storeOrderHref(orderId),
    searchParams,
  );
  const { store } = access;
  if (!store || !access.canViewStoreOrders) return notFound();
  const { storeId, storeName } = store;
  const api = await getServerApi();
  const { body } = await api
    .request(storeOrderEndpoint, 'get', {
      params: { orderId },
      headers: { 'x-expected-store-id': storeId },
    })
    .catch((error: unknown) => {
      if (error instanceof ApiError) {
        if ([400, 401, 403, 404].includes(error.status)) notFound();
        if (error.code === 'ACTIVE_STORE_CHANGED') redirect('/manage');
      }
      throw error;
    });
  const order = storeOrderData(body, storeId);

  return (
    <DashboardShell access={access}>
      <StoreOrderDetails key={order.id} initial={order} storeName={storeName} />
    </DashboardShell>
  );
}
