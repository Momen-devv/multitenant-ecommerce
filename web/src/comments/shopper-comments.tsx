'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { api } from '@/lib/api/client';
import { Button } from '@/storefront/ui/button';
import {
  commentError,
  listComments,
  type CommentPage,
  type CommentProduct,
  type ProductComment,
} from './api';
import { CommentContent, CommentList } from './comment-list';

export function ShopperComments({
  product,
  firstPage,
  userId,
  ownComment,
  ownError,
  signInUrl,
}: {
  product: CommentProduct;
  firstPage: CommentPage | { error: string };
  userId?: string;
  ownComment?: ProductComment;
  ownError?: string;
  signInUrl: string;
}) {
  const [own, setOwn] = useState(ownComment);
  const [ownUnavailable, setOwnUnavailable] = useState(Boolean(ownError));
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(ownError ?? '');
  const [notice, setNotice] = useState('');
  const creation = useRef<{ content: string; key: string } | null>(null);
  const productId = product.productId;

  async function run(operation: () => Promise<void>, fallback: string) {
    setPending(true);
    setError('');
    setNotice('');
    try {
      await operation();
    } catch (failure) {
      setError(commentError(failure, fallback));
    } finally {
      setPending(false);
    }
  }

  function createComment(content: string) {
    const attempt =
      creation.current?.content === content
        ? creation.current
        : { content, key: crypto.randomUUID() };
    creation.current = attempt;
    return api.request('/api/v1/products/{productId}/comments', 'post', {
      params: { productId },
      headers: { 'Idempotency-Key': attempt.key },
      body: { content },
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || pending) return;
    void run(async () => {
      const { body } = own
        ? await api.request(
            '/api/v1/products/{productId}/comments/{commentId}',
            'patch',
            {
              params: { productId, commentId: own.id },
              body: { content },
            },
          )
        : await createComment(content);
      if (!body.data) throw new Error('Missing saved comment.');
      setNotice(own ? 'Comment updated.' : 'Comment posted.');
      setOwn(body.data);
      setEditing(false);
      setDraft('');
      creation.current = null;
    }, 'Your comment could not be saved. Try again.');
  }

  function remove() {
    if (!own || pending) return;
    void run(async () => {
      await api.request(
        '/api/v1/products/{productId}/comments/{commentId}',
        'delete',
        {
          params: { productId, commentId: own.id },
        },
      );
      setOwn(undefined);
      setConfirmDelete(false);
      setNotice('Comment deleted.');
    }, 'Your comment could not be deleted. Try again.');
  }

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="mt-12 space-y-4 border-t border-border pt-8"
    >
      <h2 id="comments-heading" className="text-2xl font-semibold">
        Product comments
      </h2>
      {!userId && !ownUnavailable && (
        <Link href={signInUrl} className="text-sm font-medium underline">
          Sign in to leave a comment
        </Link>
      )}
      {userId && ownUnavailable && (
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() =>
            void run(async () => {
              const result = await listComments(api, product, { userId });
              setOwn(result.items[0]);
              setOwnUnavailable(false);
            }, 'Your comment could not be loaded.')
          }
        >
          {pending ? 'Loading…' : 'Retry loading your comment'}
        </Button>
      )}
      {userId && !ownUnavailable && (
        <div className="space-y-3 rounded-lg border border-border p-4">
          {own && !editing ? (
            <>
              <CommentContent comment={own} author="Your comment" />
              {confirmDelete ? (
                <div className="space-y-2">
                  <p className="text-sm">Delete your comment?</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={pending}
                      onClick={remove}
                    >
                      {pending ? 'Deleting…' : 'Delete comment'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={pending}
                      onClick={() => {
                        setConfirmDelete(false);
                        setError('');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setDraft(own.content);
                      setEditing(true);
                      setNotice('');
                    }}
                  >
                    Edit your comment
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setConfirmDelete(true);
                      setNotice('');
                    }}
                  >
                    Delete your comment
                  </Button>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={save} className="space-y-3">
              <label
                htmlFor="product-comment"
                className="block text-sm font-medium"
              >
                {editing ? 'Edit your comment' : 'Write a comment'}
              </label>
              <textarea
                id="product-comment"
                required
                maxLength={2000}
                rows={4}
                disabled={pending}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="block w-full rounded-md border border-input bg-background p-3"
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={pending || !draft.trim()}>
                  {pending
                    ? 'Saving…'
                    : editing
                      ? 'Save comment'
                      : 'Post comment'}
                </Button>
                {editing && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => {
                      setEditing(false);
                      setError('');
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          )}
          {notice && (
            <p role="status" className="text-sm">
              {notice}
            </p>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <CommentList
        product={product}
        initial={firstPage}
        excludeUserId={userId}
      />
    </section>
  );
}
