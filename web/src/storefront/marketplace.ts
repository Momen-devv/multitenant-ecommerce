import 'server-only';

import { getServerApi } from '@/lib/api/server';

export async function getMarketplaceStores(
  limit: number,
  offset = 0,
  sort?: 'featured',
) {
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/marketplace/stores', 'get', {
    query: { limit, offset, sort },
  });
  return body.data;
}

export async function getMarketplaceCategories() {
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/marketplace/categories', 'get');
  return body.data?.items;
}

export async function getSharedCatalog() {
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/catalog', 'get');
  return body.data;
}

export async function getMarketplaceProducts(
  limit: number,
  offset = 0,
  category?: string,
  values?: string,
) {
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/marketplace/products', 'get', {
    query: { limit, offset, category, values },
  });
  return body.data;
}

export function marketplaceOffset(value?: string | string[]) {
  return typeof value === 'string' &&
    /^\d{1,5}$/.test(value) &&
    Number(value) <= 10000
    ? Number(value)
    : 0;
}
