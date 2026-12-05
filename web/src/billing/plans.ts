import 'server-only';

import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';

export async function loadPlans(
  path: '/pricing' | '/manage/billing',
  query: Record<string, string | string[] | undefined>,
) {
  const plan = typeof query.plan === 'string' && query.plan;
  const cursor = typeof query.cursor === 'string' && query.cursor;
  const api = await getServerApi();

  if (plan) {
    if (!/^[a-z0-9-]{2,64}$/.test(plan)) redirect(path);
    try {
      const { body } = await api.request('/api/v1/plans/{code}', 'get', {
        params: { code: plan },
      });
      return { plans: [body.data], reset: true };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return { plans: [], reset: true, missing: true };
      }
      throw error;
    }
  }

  try {
    const { body } = await api.request('/api/v1/plans', 'get', {
      query: { cursor: cursor || undefined, limit: 12, sort: 'name' },
    });
    return {
      plans: body.data.items,
      reset: Boolean(cursor),
      nextCursor: body.data.pageInfo.hasNextPage
        ? body.data.pageInfo.nextCursor
        : undefined,
    };
  } catch (error) {
    if (cursor && error instanceof ApiError && error.status === 400) {
      redirect(path);
    }
    throw error;
  }
}
