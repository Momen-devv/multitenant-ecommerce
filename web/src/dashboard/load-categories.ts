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
    if (
      !body.data ||
      body.data.items.some((item) => item.storeId !== storeId)
    ) {
      notFound();
    }
    items.push(...body.data.items);
    const { hasNextPage, nextCursor } = body.data.pageInfo;
    cursor = hasNextPage && nextCursor ? nextCursor : undefined;
  } while (cursor);

  return items;
}
