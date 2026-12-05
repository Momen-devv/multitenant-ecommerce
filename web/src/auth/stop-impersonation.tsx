'use client';

import { useState, useTransition } from 'react';
import { ApiError, api } from '@/lib/api/client';

export function StopImpersonation() {
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState('');

  function stop() {
    setError('');
    startTransition(async () => {
      try {
        await api.request('/api/v1/platform/impersonation/current', 'delete', {
          reloadSessionAt: '/admin/users',
        });
      } catch (failure) {
        if (failure instanceof ApiError && failure.status === 401) {
          window.location.reload();
          return;
        }
        setError(
          failure instanceof ApiError
            ? failure.message
            : 'Could not end impersonation. Try again.',
        );
      }
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={stop}
        className="rounded-md bg-amber-950 px-3 py-2 font-semibold text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-950 disabled:opacity-60"
      >
        {busy ? 'Ending impersonation…' : 'End impersonation'}
      </button>
      {error && (
        <p role="alert" className="w-full">
          {error}
        </p>
      )}
    </>
  );
}
