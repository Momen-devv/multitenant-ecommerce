import 'server-only';

import { getServerApi } from '@/lib/api/server';

export async function loadAddresses() {
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/users/addresses', 'get');
  return body.data?.items ?? [];
}
