'use client';

import { useState } from 'react';
import { ApiError } from '@/lib/api/client';

export function useAuthSubmission() {
  const [pending, setPending] = useState('');
  const [error, setError] = useState<string>();

  async function submit(
    action: string,
    run: () => Promise<void>,
    explain?: (error: ApiError) => string | undefined,
  ) {
    if (pending) return;
    setPending(action);
    setError(undefined);
    try {
      await run();
    } catch (error) {
      if (error instanceof ApiError && error.status < 500) {
        setError(
          explain?.(error) ??
            (error.status === 429
              ? 'Too many attempts. Wait a few minutes and try again.'
              : error.message),
        );
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setPending('');
    }
  }

  return { pending, error, setError, submit };
}
