import 'server-only';

import { cache } from 'react';
import { getServerApi } from '@/lib/api/server';

export const getStorefrontUser = cache(async () => {
  const api = await getServerApi();
  return api
    .request('/api/v1/auth/get-session', 'get', {
      query: { disableCookieCache: true, disableRefresh: true },
    })
    .then(
      ({ body }) => body?.user,
      () => undefined,
    );
});
