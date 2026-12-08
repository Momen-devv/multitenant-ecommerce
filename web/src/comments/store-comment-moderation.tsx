'use client';

import { useState } from 'react';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { commentError, type CommentProduct, type ProductComment } from './api';
import { CommentList } from './comment-list';

export function StoreCommentModeration({
  product,
  storeId,
  published,
}: {
  product: CommentProduct;
  storeId: string;
  published: boolean;
}) {
  const [selection, setSelection] = useState<{
    comment: ProductComment;
    remove: () => void;
  } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function removeComment() {
    if (!selection || pending) return;
    setPending(true);
    setError('');
    try {
      await api.request(
        '/api/v1/stores/me/products/{productId}/comments/{commentId}',
        'delete',
        {
          params: {
            productId: product.productId,
            commentId: selection.comment.id,
          },
          headers: { 'x-expected-store-id': storeId },
        },
      );
      selection.remove();
      setSelection(null);
      setNotice('Comment removed from the Store.');
    } catch (failure) {
      setError(commentError(failure, 'The comment could not be removed.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      id="comments"
      aria-labelledby="moderation-heading"
      className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
    >
      <h2 id="moderation-heading" className="font-semibold">
        Comment moderation
      </h2>
      {published ? (
        <CommentList
          product={product}
          staff
          action={(comment, remove) => (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setError('');
                setNotice('');
                setSelection({ comment, remove });
              }}
            >
              Remove as Store staff
            </Button>
          )}
        />
      ) : (
        <p className="text-sm text-gray-600">
          Comments are available while this Product is published.
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
      {selection && (
        <ConfirmationDialog
          title="Remove this Product comment?"
          description="This removes the comment from the storefront for everyone."
          label="Remove comment"
          busy={pending}
          error={error}
          onClose={() => setSelection(null)}
          onSubmit={(event) => {
            event.preventDefault();
            void removeComment();
          }}
        >
          <p className="max-h-32 overflow-y-auto whitespace-pre-wrap wrap-anywhere rounded-lg bg-gray-50 p-3 text-sm">
            {selection.comment.content}
          </p>
        </ConfirmationDialog>
      )}
    </section>
  );
}
