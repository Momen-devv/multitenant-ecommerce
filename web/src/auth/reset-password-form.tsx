'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import {
  AuthError,
  AuthHeading,
  authLinkClass,
  PasswordField,
} from './form-controls';
import { useAuthSubmission } from './use-auth-submission';

export function ResetPasswordForm({
  token,
  returnTo,
}: {
  token?: string;
  returnTo: string;
}) {
  const [rejected, setRejected] = useState(false);
  const { pending, error, setError, submit } = useAuthSubmission();
  const signIn = authHref('/sign-in', returnTo);
  const requestLink = authHref('/forgot-password', returnTo);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const data = new FormData(event.currentTarget);
    const newPassword = String(data.get('password'));

    if (newPassword !== data.get('confirmPassword')) {
      setError('The passwords must match.');
      return;
    }

    void submit(
      'reset',
      async () => {
        await api.request('/api/v1/auth/reset-password', 'post', {
          body: { token, newPassword },
        });
        window.location.replace(
          authHref('/sign-in', returnTo, { passwordChanged: '1' }),
        );
      },
      (error) => {
        if (error.code === 'INVALID_TOKEN' || error.code === 'TOKEN_EXPIRED') {
          setRejected(true);
          return 'This reset link is invalid, expired, or has already been used.';
        }
      },
    );
  }

  return (
    <>
      <AuthHeading title="Reset your password" />
      {!token || rejected ? (
        <AuthError message="This reset link is invalid, expired, or has already been used." />
      ) : (
        <form method="post" onSubmit={handleSubmit}>
          <fieldset disabled={Boolean(pending)} className="space-y-5">
            <PasswordField isNew label="New password" />
            <PasswordField
              isNew
              name="confirmPassword"
              label="Confirm new password"
            />
            <AuthError message={error} />
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={Boolean(pending)}
            >
              {pending ? 'Updating password…' : 'Update password'}
            </Button>
          </fieldset>
        </form>
      )}
      <div className="mt-5 flex flex-wrap gap-4 text-sm">
        <Link href={requestLink} className={authLinkClass}>
          Request a new reset link
        </Link>
        <Link href={signIn} className={authLinkClass}>
          Back to sign in
        </Link>
      </div>
    </>
  );
}
