'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import {
  AuthError,
  AuthHeading,
  PasswordField,
  authLinkClass,
} from './form-controls';
import { CodeField, PhoneField } from './phone-fields';
import { useAuthSubmission } from './use-auth-submission';

type PhoneAuthProps = {
  returnTo: string;
} & ({ mode: 'sign-in' } | { mode: 'reset'; sms: boolean | null });

export function PhoneAuthForm(props: PhoneAuthProps) {
  const { mode, returnTo } = props;
  const resetting = mode === 'reset';
  const [target, setTarget] = useState('');
  const { pending, error, setError, submit } = useAuthSubmission();
  const signIn = authHref('/sign-in', returnTo);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const phoneNumber = target || String(data.get('phoneNumber')).trim();
    const password = String(data.get('password') ?? '');
    if (resetting && target && password !== data.get('confirmPassword')) {
      setError('The passwords must match.');
      return;
    }

    void submit('phone', async () => {
      if (!resetting) {
        await api.request('/api/v1/users/phone/sign-in', 'post', {
          body: { phoneNumber, password, rememberMe: data.has('rememberMe') },
        });
        window.location.assign(returnTo);
      } else if (!target) {
        await api.request(
          '/api/v1/users/phone/password-reset/request',
          'post',
          {
            body: { phoneNumber },
          },
        );
        setTarget(phoneNumber);
      } else {
        await api.request(
          '/api/v1/users/phone/password-reset/confirm',
          'post',
          {
            body: {
              phoneNumber,
              otp: String(data.get('code')),
              newPassword: password,
            },
          },
        );
        window.location.assign(
          authHref('/sign-in', returnTo, { passwordChanged: '1' }),
        );
      }
    });
  }

  return (
    <>
      <AuthHeading
        title={resetting ? 'Reset password by SMS' : 'Sign in with phone'}
        description={
          resetting
            ? 'Use the verified phone number on your account.'
            : 'Enter your verified account phone and password.'
        }
      />
      {resetting && !props.sms ? (
        <AuthError
          message={
            props.sms === false
              ? 'SMS password recovery is unavailable because the SMS provider is not configured.'
              : 'SMS availability could not be checked. Reload this page or reset by email.'
          }
        />
      ) : (
        <form method="post" onSubmit={handleSubmit}>
          <fieldset disabled={Boolean(pending)} className="space-y-5">
            {target ? (
              <>
                <p role="status" className="text-sm text-gray-700">
                  If {target} is linked to an eligible account, a code was sent.
                </p>
                <CodeField />
                <PasswordField isNew label="New password" />
                <PasswordField
                  isNew
                  name="confirmPassword"
                  label="Confirm new password"
                />
              </>
            ) : (
              <PhoneField />
            )}
            {!resetting && (
              <>
                <PasswordField />
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    className="size-4 accent-brand-600"
                  />
                  Keep me signed in
                </label>
              </>
            )}
            <AuthError message={error} />
            <Button type="submit" size="lg" className="w-full">
              {pending
                ? 'Submitting…'
                : !resetting
                  ? 'Sign in'
                  : target
                    ? 'Reset password'
                    : 'Send code'}
            </Button>
            {target && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setTarget('');
                  setError(undefined);
                }}
              >
                Start over
              </Button>
            )}
          </fieldset>
        </form>
      )}
      <div className="mt-5 flex flex-wrap gap-4 text-sm">
        <Link href={signIn} className={authLinkClass}>
          Sign in with email
        </Link>
        <Link
          href={authHref(
            resetting ? '/forgot-password' : '/forgot-password/phone',
            returnTo,
          )}
          className={authLinkClass}
        >
          {resetting ? 'Reset by email' : 'Forgot password?'}
        </Link>
        {!resetting && (
          <Link
            href={authHref('/reactivate-account', returnTo)}
            className={authLinkClass}
          >
            Reactivate account
          </Link>
        )}
      </div>
    </>
  );
}
