import 'server-only';

import { redirect } from 'next/navigation';
import { getServerApi } from '@/lib/api/server';
import { authHref } from './navigation';

export async function requireSession(
  pathname: string,
  searchParams: Promise<Record<string, string | string[] | undefined>>,
) {
  const api = await getServerApi();
  const { body: session } = await api.request(
    '/api/v1/auth/get-session',
    'get',
    { query: { disableCookieCache: true } },
  );
  if (session) return session;

  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) query.append(key, item);
    }
  }
  redirect(
    authHref('/sign-in', query.size ? `${pathname}?${query}` : pathname),
  );
}
