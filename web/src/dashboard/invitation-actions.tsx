'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError, api } from '@/lib/api/client';
import { Button } from './ui/button';

export function InvitationActions({
  invitationId,
  expiresAt,
}: {
  invitationId: string;
  expiresAt: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<'accept' | 'reject' | null>(null);
  const [error, setError] = useState('');

  async function respond(action: 'accept' | 'reject') {
    if (pending) return;
    if (Date.parse(expiresAt) <= Date.now()) {
      router.refresh();
      return;
    }
    setPending(action);
    setError('');
    try {
      await api.request(
        `/api/v1/stores/invitations/{invitationId}/${action}`,
        'post',
        { params: { invitationId } },
      );
      // Acceptance sets the active Store on the server. Reload the workspace with fresh access.
      window.location.replace(
        action === 'accept' ? '/manage/team' : '/account/invitations',
      );
    } catch (error) {
      setError(
        error instanceof ApiError && error.status < 500
          ? error.message
          : 'Could not respond to the invitation. Try again.',
      );
      setPending(null);
      router.refresh();
    }
  }

  return (
    <div className="mt-4" aria-busy={pending !== null}>
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending !== null}
          onClick={() => void respond('accept')}
        >
          {pending === 'accept' ? 'Accepting…' : 'Accept invitation'}
        </Button>
        <Button
          variant="outline"
          disabled={pending !== null}
          onClick={() => void respond('reject')}
        >
          {pending === 'reject' ? 'Rejecting…' : 'Reject invitation'}
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
