'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button } from '@/dashboard/ui/button';
import { Separator } from '@/dashboard/ui/separator';
import { api } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import {
  AuthError,
  AuthField,
  AuthHeading,
  authLinkClass,
  PasswordField,
} from './form-controls';
import { useAuthSubmission } from './use-auth-submission';
import {
  socialProviders,
  type SocialAvailability,
  type SocialProvider,
} from './social-providers';

export function CredentialsForm({
  mode,
  returnTo,
  socialFailed,
  passwordChanged = false,
  available,
}: {
  mode: 'sign-in' | 'sign-up';
  returnTo: string;
  socialFailed: boolean;
  passwordChanged?: boolean;
  available: SocialAvailability;
}) {
  const signingUp = mode === 'sign-up';
  const [checkEmail, setCheckEmail] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [showSocialFailure, setShowSocialFailure] = useState(socialFailed);
  const { pending, error, setError, submit } = useAuthSubmission();
  const signIn = authHref('/sign-in', returnTo);
  const verify = authHref('/verify-email', returnTo);

  function handleCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email')).trim();
    const password = String(data.get('password'));
    const firstName = String(data.get('firstName') ?? '').trim();
    const lastName = String(data.get('lastName') ?? '').trim();

    setShowSocialFailure(false);
    setNeedsVerification(false);
    if (signingUp && password !== data.get('confirmPassword')) {
      setError('The passwords must match.');
      return;
    }
    if (signingUp && (!firstName || !lastName)) {
      setError('Enter your first and last name.');
      return;
    }

    void submit(
      'email',
      async () => {
        const origin = window.location.origin;
        if (signingUp) {
          const callbackURL = new URL(
            authHref('/verify-email', returnTo, { verified: '1' }),
            origin,
          ).href;
          await api.request('/api/v1/auth/sign-up', 'post', {
            body: {
              name: `${firstName} ${lastName}`,
              email,
              password,
              callbackURL,
            },
          });
          setCheckEmail(true);
        } else {
          await api.request('/api/v1/auth/sign-in', 'post', {
            body: {
              email,
              password,
              rememberMe: data.has('rememberMe'),
              callbackURL: new URL(returnTo, origin).href,
            },
          });
          window.location.assign(returnTo);
        }
      },
      (error) => {
        if (error.code === 'EMAIL_NOT_VERIFIED') {
          setNeedsVerification(true);
          return 'Verify your email address before signing in.';
        }
      },
    );
  }

  function handleSocial(provider: SocialProvider) {
    setShowSocialFailure(false);
    setNeedsVerification(false);
    void submit(provider, async () => {
      const origin = window.location.origin;
      const { body } = await api.request(
        '/api/v1/auth/sign-in-social',
        'post',
        {
          body: {
            provider,
            callbackURL: new URL(returnTo, origin).href,
            errorCallbackURL: new URL(
              authHref(signingUp ? '/sign-up' : '/sign-in', returnTo),
              origin,
            ).href,
          },
        },
      );
      if (!body.url) throw new Error('Missing provider URL');
      window.location.assign(body.url);
    });
  }

  if (checkEmail) {
    return (
      <>
        <AuthHeading title="Check your email" />
        <p role="status" className="mb-6 text-gray-600">
          Open the verification link to finish setting up your account.
        </p>
        <div className="flex flex-wrap gap-4 text-sm">
          <Link href={verify} className={authLinkClass}>
            Resend verification email
          </Link>
          <Link href={signIn} className={authLinkClass}>
            Sign in
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <AuthHeading title={signingUp ? 'Sign up' : 'Sign in'} />
      {passwordChanged && (
        <p role="status" className="mb-5 text-sm text-green-800">
          Password updated. Sign in with your new password.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {socialProviders.map(([provider, label]) => (
          <Button
            key={provider}
            type="button"
            size="lg"
            variant="outline"
            disabled={Boolean(pending) || !available?.[provider]}
            onClick={() => handleSocial(provider)}
          >
            <Image
              src={`/auth/${provider}.svg`}
              alt=""
              width={18}
              height={18}
              unoptimized
              className="shrink-0"
            />
            {pending === provider
              ? 'Connecting…'
              : available?.[provider]
                ? `Continue with ${label}`
                : `${label} unavailable`}
          </Button>
        ))}
      </div>
      {!available && (
        <p className="mt-3 text-sm text-gray-600">
          Social sign-in availability could not be checked.
        </p>
      )}
      <div className="my-5 flex items-center gap-3 text-sm text-gray-500">
        <Separator className="flex-1" />
        or use email
        <Separator className="flex-1" />
      </div>
      <form method="post" onSubmit={handleCredentials}>
        <fieldset disabled={Boolean(pending)} className="space-y-5">
          {signingUp && (
            <div className="grid gap-5 sm:grid-cols-2">
              <AuthField
                label="First name"
                name="firstName"
                autoComplete="given-name"
              />
              <AuthField
                label="Last name"
                name="lastName"
                autoComplete="family-name"
              />
            </div>
          )}
          <AuthField
            label="Email"
            name="email"
            type="email"
            autoComplete={signingUp ? 'email' : 'username'}
          />
          <PasswordField isNew={signingUp} />
          {signingUp ? (
            <PasswordField
              isNew
              name="confirmPassword"
              label="Confirm password"
            />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <label className="flex items-center gap-2 text-gray-700">
                <input
                  type="checkbox"
                  name="rememberMe"
                  className="size-4 accent-brand-600"
                />
                Keep me signed in
              </label>
              <Link
                href={authHref('/forgot-password', returnTo)}
                className={authLinkClass}
              >
                Forgot password?
              </Link>
            </div>
          )}
          <AuthError
            message={
              error ??
              (showSocialFailure
                ? 'Social sign-in failed. Please try again.'
                : undefined)
            }
          />
          {needsVerification && (
            <Link href={verify} className={`block text-sm ${authLinkClass}`}>
              Resend verification email
            </Link>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={Boolean(pending)}
          >
            {pending === 'email'
              ? signingUp
                ? 'Creating account…'
                : 'Signing in…'
              : signingUp
                ? 'Sign up'
                : 'Sign in'}
          </Button>
        </fieldset>
      </form>
      <p className="mt-5 text-sm text-gray-700">
        {signingUp ? 'Already have an account?' : 'New to Marketplace?'}{' '}
        <Link
          href={signingUp ? signIn : authHref('/sign-up', returnTo)}
          className={authLinkClass}
        >
          {signingUp ? 'Sign in' : 'Sign up'}
        </Link>
      </p>
      {!signingUp && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <Link
            href={authHref('/sign-in/phone', returnTo)}
            className={authLinkClass}
          >
            Sign in with phone
          </Link>
          <Link
            href={authHref('/reactivate-account', returnTo)}
            className={authLinkClass}
          >
            Reactivate account
          </Link>
        </div>
      )}
    </>
  );
}
