import 'server-only';

import { notFound } from 'next/navigation';
import { cache } from 'react';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';

export const getStorefront = cache(async (storeSlug: string) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(storeSlug)) notFound();

  const api = await getServerApi();
  const { body } = await api
    .request('/api/v1/stores/{storeSlug}/storefront', 'get', {
      params: { storeSlug },
    })
    .catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    });
  if (!body.data) throw new Error('Missing storefront details');
  return body.data;
});
