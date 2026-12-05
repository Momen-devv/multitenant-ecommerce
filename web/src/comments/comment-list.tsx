'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button as DashboardButton } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { Button as StorefrontButton } from '@/storefront/ui/button';
import { cn } from '@/lib/utils';
import {
  commentError,
  listComments,
  type CommentPage,
  type CommentProduct,
  type ProductComment,
} from './api';

const dateFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});

export function CommentContent({
  comment,
  author = 'Shopper',
}: {
  comment: ProductComment;
  author?: string;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
        <span className="font-medium">{author}</span>
        <time dateTime={comment.createdAt} className="opacity-70">
          {dateFormat.format(new Date(comment.createdAt))}
        </time>
      </div>
      <p className="whitespace-pre-wrap wrap-anywhere">{comment.content}</p>
    </div>
  );
}

export function CommentList({
  product,
  initial,
  excludeUserId,
  staff = false,
  action,
}: {
  product: CommentProduct;
  initial?: CommentPage | { error: string };
  excludeUserId?: string;
  staff?: boolean;
  action?: (comment: ProductComment, remove: () => void) => ReactNode;
}) {
  const firstPage = initial && 'items' in initial ? initial : undefined;
  const initialError = initial && 'error' in initial ? initial.error : '';
  const [page, setPage] = useState(firstPage);
  const [error, setError] = useState(initialError);
  const [pending, setPending] = useState(!initial);
  const { productSlug, storeSlug } = product;
  const Button = staff ? DashboardButton : StorefrontButton;

  useEffect(() => {
    if (initial) return;
    const controller = new AbortController();
    const { signal } = controller;
    void listComments(api, { productSlug, storeSlug }, { signal })
      .then(setPage)
      .catch((failure: unknown) => {
        if (!signal.aborted)
          setError(commentError(failure, 'Comments could not be loaded.'));
      })
      .finally(() => {
        if (!signal.aborted) setPending(false);
      });
    return () => controller.abort();
  }, [initial, productSlug, storeSlug]);

  async function load(cursor?: string) {
    setPending(true);
    setError('');
    try {
      const next = await listComments(api, product, { cursor });
      setPage((previous) => ({
        items: cursor
          ? [...(previous?.items ?? []), ...next.items]
          : next.items,
        pageInfo: next.pageInfo,
      }));
    } catch (failure) {
      setError(commentError(failure, 'Comments could not be loaded.'));
    } finally {
      setPending(false);
    }
  }

  const items = page?.items.filter(
    (comment) => comment.userId !== excludeUserId,
  );
  const cursor = page?.pageInfo.nextCursor;

  return (
    <div className="space-y-3">
      {items && items.length > 0 && (
        <ul
          className="space-y-3"
          aria-label={staff ? 'Comments to moderate' : 'Shopper comments'}
        >
          {items.map((comment) => (
            <li
              key={comment.id}
              className={cn(
                'flex flex-wrap items-start justify-between gap-3 rounded-lg border p-4',
                staff ? 'border-gray-200' : 'border-border',
              )}
            >
              <CommentContent comment={comment} />
              {action?.(comment, () => {
                setPage(
                  (previous) =>
                    previous && {
                      ...previous,
                      items: previous.items.filter(
                        ({ id }) => id !== comment.id,
                      ),
                    },
                );
              })}
            </li>
          ))}
        </ul>
      )}
      {page && !items?.length && !cursor && (
        <p className="text-sm opacity-70">
          {excludeUserId ? 'No other comments yet.' : 'No comments yet.'}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {pending && (
        <p role="status" className="text-sm">
          Loading comments…
        </p>
      )}
      {!pending && (cursor || (!page && error)) && (
        <Button
          type="button"
          variant="outline"
          onClick={() => void load(cursor ?? undefined)}
        >
          {error ? 'Retry loading comments' : 'Load more comments'}
        </Button>
      )}
    </div>
  );
}
