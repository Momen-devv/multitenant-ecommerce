'use client';

import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { useAuthSubmission } from './use-auth-submission';

export function SignOutButton() {
  const { pending, error, submit } = useAuthSubmission();

  function signOut() {
    void submit('sign-out', async () => {
      const { body } = await api.request('/api/v1/auth/sign-out', 'post');
      if (!body.success) throw new Error('Sign-out failed');
      window.location.replace('/sign-in');
    });
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={Boolean(pending)}
        onClick={signOut}
      >
        {pending ? 'Signing out…' : 'Sign out'}
      </Button>
    </div>
  );
}
