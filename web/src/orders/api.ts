import type { components } from '@/lib/api/schema';

export const ordersPath = '/account/orders';
export const ordersEndpoint = '/api/v1/users/me/orders';
export const orderEndpoint = '/api/v1/users/me/orders/{orderId}';
export const cancelOrderEndpoint = '/api/v1/users/me/orders/{orderId}/cancel';

export type ShopperOrder = components['schemas']['OrderResponseDto'];

export function orderHref(orderId: string) {
  return `${ordersPath}/${encodeURIComponent(orderId)}` as const;
}

export function orderData<T>({ data }: { data?: T | null }): T {
  if (!data) throw new Error('Missing order response.');
  return data;
}
