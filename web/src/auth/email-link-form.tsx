'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import {
  AuthError,
  AuthField,
  AuthHeading,
  authLinkClass,
} from './form-controls';
import { useAuthSubmission } from './use-auth-submission';

export function EmailLinkForm({
  mode,
  returnTo,
  verification,
  deactivated,
}: {
  mode: 'verify' | 'reset' | 'reactivate';
  returnTo: string;
  verification?: 'verified' | 'invalid';
  deactivated?: boolean;
}) {
  const verifying = mode === 'verify';
  const reactivating = mode === 'reactivate';
  const [sent, setSent] = useState(false);
  const { pending, error, submit } = useAuthSubmission();
  const signIn = authHref('/sign-in', returnTo);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email')).trim();

    void submit('email', async () => {
      const origin = window.location.origin;
      if (verifying) {
        const callbackURL = new URL(
          authHref('/verify-email', returnTo, { verified: '1' }),
          origin,
        ).href;
        await api.request('/api/v1/auth/send-verification-email', 'post', {
          body: { email, callbackURL },
        });
      } else if (reactivating) {
        await api.request('/api/v1/users/account/reactivate/request', 'post', {
          body: { email },
        });
      } else {
        const redirectTo = new URL(
          authHref('/reset-password', returnTo),
          origin,
        ).href;
        await api.request('/api/v1/auth/request-password-reset', 'post', {
          body: { email, redirectTo },
        });
      }
      setSent(true);
    });
  }

  if (verification === 'verified') {
    return (
      <>
        <AuthHeading
          title="Email verified"
          description="You can now sign in to your account."
        />
        <Link href={signIn} className={authLinkClass}>
          Continue to sign in
        </Link>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title={
          verifying
            ? 'Verify your email'
            : reactivating
              ? 'Reactivate account'
              : 'Forgot password'
        }
        description={
          verifying
            ? 'Enter your email address to request a new verification link.'
            : reactivating
              ? 'Enter your account email to request a reactivation link.'
              : 'Enter the email address you use to sign in.'
        }
      />
      {deactivated && (
        <p role="status" className="mb-5 text-sm text-green-800">
          Your account is deactivated and you’ve been signed out.
        </p>
      )}
      {verification === 'invalid' && (
        <div className="mb-5">
          <AuthError message="This verification link is invalid or expired." />
        </div>
      )}
      {sent ? (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-900"
        >
          {verifying
            ? 'If the address is eligible for verification, you’ll receive a new link by email.'
            : reactivating
              ? 'If that address belongs to a deactivated account, you’ll receive a reactivation link. Open it to confirm, then return to sign in.'
              : 'If an account uses that email address, you’ll receive a password reset link.'}
        </p>
      ) : (
        <form method="post" onSubmit={handleSubmit}>
          <fieldset disabled={Boolean(pending)} className="space-y-5">
            <AuthField
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
            />
            <AuthError message={error} />
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={Boolean(pending)}
            >
              {pending
                ? 'Sending…'
                : verifying
                  ? 'Send verification link'
                  : reactivating
                    ? 'Send reactivation link'
                    : 'Send reset link'}
            </Button>
          </fieldset>
        </form>
      )}
      <div className="mt-5 flex flex-wrap gap-4 text-sm">
        <Link href={signIn} className={authLinkClass}>
          Back to sign in
        </Link>
        {mode === 'reset' && (
          <Link
            href={authHref('/forgot-password/phone', returnTo)}
            className={authLinkClass}
          >
            Reset by text message
          </Link>
        )}
      </div>
    </>
  );
}
