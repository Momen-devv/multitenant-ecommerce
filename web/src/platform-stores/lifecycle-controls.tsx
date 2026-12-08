'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import { Button } from '@/dashboard/ui/button';
import { ApiError, api } from '@/lib/api/client';
import type { PlatformStore } from '@/lib/api/contracts';

export function StoreLifecycleControls({
  store,
}: {
  store: Pick<PlatformStore, 'id' | 'name' | 'status'>;
}) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const active = store.status === 'active';
  const label = active ? 'Suspend store' : 'Reactivate store';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const reason = String(
      new FormData(event.currentTarget).get('reason') ?? '',
    ).trim();
    const length = [...reason].length;
    if (length < 10 || length > 500) {
      setError('Enter a reason between 10 and 500 characters.');
      return;
    }

    setError('');
    startTransition(async () => {
      try {
        const { body } = await api.request(
          active
            ? '/api/v1/platform/stores/{storeId}/suspend'
            : '/api/v1/platform/stores/{storeId}/reactivate',
          'post',
          { params: { storeId: store.id }, body: { reason } },
        );
        setConfirming(false);
        setFeedback(body.message);
        router.refresh();
      } catch (failure) {
        setError(
          failure instanceof ApiError
            ? failure.message
            : 'Could not update the store. Try again.',
        );
      }
    });
  }

  return (
    <div className="mt-5 space-y-3">
      <Button
        type="button"
        variant={active ? 'destructive' : 'default'}
        disabled={busy}
        onClick={() => {
          setError('');
          setFeedback('');
          setConfirming(true);
        }}
      >
        {label}
      </Button>
      {feedback && (
        <p role="status" className="text-sm text-green-800">
          {feedback}
        </p>
      )}
      {confirming && (
        <ConfirmationDialog
          title={label}
          description={
            active
              ? `Suspending ${store.name} hides its catalog from shoppers.`
              : `Reactivating ${store.name} restores public access to its published catalog.`
          }
          label={label}
          busy={busy}
          error={error}
          onClose={() => setConfirming(false)}
          onSubmit={submit}
        >
          <label className="grid gap-1.5 text-sm font-medium">
            Reason (10–500 characters)
            <textarea
              name="reason"
              required
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-normal"
            />
          </label>
        </ConfirmationDialog>
      )}
    </div>
  );
}
