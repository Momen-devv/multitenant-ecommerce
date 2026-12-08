import 'server-only';

import { notFound } from 'next/navigation';
import type { ManagedCategory } from '@/lib/api/contracts';
import type { getServerApi } from '@/lib/api/server';

export async function listCategories(
  api: Awaited<ReturnType<typeof getServerApi>>,
  storeId: string,
) {
  const items: ManagedCategory[] = [];
  let cursor: string | undefined;

  do {
    const { body } = await api.request('/api/v1/categories', 'get', {
      query: { limit: 100, cursor },
    });
    const { data } = body;
    if (!data || data.items.some((item) => item.storeId !== storeId)) {
      return notFound();
    }
    items.push(...data.items);
    const { hasNextPage, nextCursor } = data.pageInfo;
    cursor = hasNextPage && nextCursor ? nextCursor : undefined;
  } while (cursor);

  return items;
}
