import 'server-only';

import { headers } from 'next/headers';
import { createApiClient } from './client';
import { apiOrigin } from './origin';

export async function getServerApi() {
  const incoming = await headers();
  const origin = apiOrigin();

  return createApiClient<'get'>((path, init) => {
    const forwarded = new Headers(init.headers);
    for (const name of ['cookie', 'x-correlation-id']) {
      const value = incoming.get(name);
      if (value) forwarded.set(name, value);
    }
    return fetch(origin + path, { ...init, headers: forwarded });
  });
}
