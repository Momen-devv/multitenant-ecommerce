import 'server-only';

import { getServerApi } from '@/lib/api/server';

export async function getAuthCapabilities() {
  try {
    const api = await getServerApi();
    const { body } = await api.request('/api/v1/auth/capabilities', 'get');
    return body.data ?? null;
  } catch {
    return null;
  }
}
