'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthField, PasswordField, authLinkClass } from '@/auth/form-controls';
import { useAuthSubmission } from '@/auth/use-auth-submission';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import { AccountSettingsCard, AccountSettingsForm } from './settings-form';

export function EmailSettings({
  email,
  verified,
  changed,
}: {
  email: string;
  verified: boolean;
  changed: boolean;
}) {
  return (
    <AccountSettingsCard title="Email address">
      <p className="mb-4 break-all text-sm text-gray-600">
        {email} · {verified ? 'Verified' : 'Unverified'}
      </p>
      {changed && (
        <p role="status" className="mb-4 text-sm text-green-800">
          Email address updated.
        </p>
      )}
      <AccountSettingsForm
        label="Request email change"
        reset
        onSave={async (data) => {
          const newEmail = String(data.get('newEmail')).trim();
          const callbackURL = new URL(
            '/account/security?emailChanged=1',
            window.location.origin,
          ).href;
          await api.request('/api/v1/auth/change-email', 'post', {
            body: { newEmail, callbackURL },
          });
          return 'Check your new email address for a verification link.';
        }}
      >
        <AuthField
          label="New email address"
          name="newEmail"
          type="email"
          autoComplete="email"
        />
      </AccountSettingsForm>
    </AccountSettingsCard>
  );
}

export function PasswordSettings({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  return (
    <AccountSettingsCard title="Password">
      {hasPassword ? (
        <AccountSettingsForm
          label="Change password"
          reset
          onSave={async (data) => {
            await api.request('/api/v1/auth/change-password', 'post', {
              body: {
                currentPassword: String(data.get('currentPassword')),
                newPassword: String(data.get('newPassword')),
                revokeOtherSessions: data.has('revokeOtherSessions'),
              },
            });
            if (data.has('revokeOtherSessions')) router.refresh();
            return 'Password updated.';
          }}
        >
          <PasswordField name="currentPassword" label="Current password" />
          <PasswordField name="newPassword" label="New password" isNew />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="revokeOtherSessions"
              className="size-4 accent-brand-600"
            />
            Sign out other sessions
          </label>
        </AccountSettingsForm>
      ) : (
        <Link
          href={authHref('/forgot-password', '/account/security')}
          className={`text-sm ${authLinkClass}`}
        >
          Set a password by email
        </Link>
      )}
    </AccountSettingsCard>
  );
}

export function AccountDeactivation() {
  const [confirming, setConfirming] = useState(false);
  const { pending, error, setError, submit } = useAuthSubmission();

  return (
    <AccountSettingsCard title="Deactivate account">
      <p className="mb-4 text-sm text-gray-600">
        Deactivation signs you out of all sessions. Request a reactivation link
        within 30 days to restore access before your account is eligible for
        deletion.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setError(undefined);
          setConfirming(true);
        }}
      >
        Deactivate account
      </Button>
      {confirming && (
        <ConfirmationDialog
          title="Deactivate your account?"
          description="You’ll be signed out now. You can request a reactivation link with your account email."
          label="Deactivate account"
          busy={Boolean(pending)}
          error={error ?? ''}
          onClose={() => setConfirming(false)}
          onSubmit={(event) => {
            event.preventDefault();
            void submit('deactivate', async () => {
              await api.request('/api/v1/users/account/deactivate', 'post');
              window.location.assign('/reactivate-account?deactivated=1');
            });
          }}
        />
      )}
    </AccountSettingsCard>
  );
}
