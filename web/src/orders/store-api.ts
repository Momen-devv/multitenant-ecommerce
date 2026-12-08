import type { components } from '@/lib/api/schema';
import { orderData } from './api';

export const storeOrdersPath = '/manage/orders';
export const storeOrdersEndpoint = '/api/v1/stores/me/orders';
export const storeOrderEndpoint = '/api/v1/stores/me/orders/{orderId}';

export const storeOrderActions = {
  prepare: 'Mark as preparing',
  ship: 'Mark as shipped',
  deliver: 'Mark as delivered',
  cancel: 'Cancel order',
  'return-to-store': 'Return to store',
  'refund/retry': 'Retry refund',
} as const;

export type StoreOrderAction = keyof typeof storeOrderActions;
type Schemas = components['schemas'];
export type StoreOrder = Schemas['OrderResponseDto'];
type CommandBodies = {
  prepare: Schemas['OrderVersionDto'];
  ship: Schemas['ShipOrderDto'];
  deliver: Schemas['DeliverOrderDto'];
  cancel: Schemas['StaffCancelOrderDto'];
  'return-to-store': Schemas['ReturnToStoreOrderDto'];
  'refund/retry': Schemas['OrderVersionDto'];
};

export type StoreOrderCommand = {
  [A in StoreOrderAction]: {
    action: A;
    key: string;
    body: CommandBodies[A];
  };
}[StoreOrderAction];

export function storeOrderHref(orderId: string) {
  return `${storeOrdersPath}/${encodeURIComponent(orderId)}` as const;
}

export function storeOrderData<T extends { storeId: string }>(
  response: { data?: T | null },
  storeId: string,
) {
  const order = orderData(response);
  if (order.storeId !== storeId) throw new Error('The active Store changed.');
  return order;
}
