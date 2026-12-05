import { ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { getServerApi } from '@/lib/api/server';

export type ProductComment = components['schemas']['ProductCommentDto'];
export type CommentPage = components['schemas']['ProductCommentListDto'];
export type CommentProduct = {
  productId: string;
  productSlug: string;
  storeSlug: string;
};

export async function listComments(
  client: Awaited<ReturnType<typeof getServerApi>>,
  { productSlug, storeSlug }: Omit<CommentProduct, 'productId'>,
  {
    cursor,
    userId,
    signal,
  }: {
    cursor?: string;
    userId?: string;
    signal?: AbortSignal;
  } = {},
) {
  const { body } = await client.request(
    '/api/v1/stores/{storeSlug}/products/{productSlug}/comments',
    'get',
    {
      params: { productSlug, storeSlug },
      query: userId
        ? { limit: 1, filter: { userId: { eq: userId } } }
        : { limit: 10, cursor },
      signal,
    },
  );
  if (!body.data) throw new Error('The API did not return the comments.');
  return body.data;
}

export function commentError(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}
