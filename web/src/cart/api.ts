import { ApiError, type createApiClient } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type StoreCart = components['schemas']['CartDetailResponseDto'];

export const storeCartEndpoint = '/api/v1/stores/{storeId}/cart';
export const cartItemEndpoint =
  '/api/v1/stores/{storeId}/cart/items/{variantId}';

export function cartData({ data }: { data: StoreCart | null }) {
  if (!data) throw new Error('Missing Store Cart');
  return data;
}

export async function readStoreCart(
  api: ReturnType<typeof createApiClient<'get'>>,
  storeId: string,
) {
  const { body } = await api.request(storeCartEndpoint, 'get', {
    params: { storeId },
  });
  return cartData(body);
}

export function cartErrorMessage(error: unknown) {
  if (!(error instanceof ApiError))
    return 'Could not update your Cart. Try again.';
  switch (error.code) {
    case 'INSUFFICIENT_STOCK':
      return 'There is not enough stock for that quantity. Choose a smaller quantity.';
    case 'PRODUCT_UNAVAILABLE':
      return 'This variant is currently unavailable.';
    default:
      return error.message;
  }
}
