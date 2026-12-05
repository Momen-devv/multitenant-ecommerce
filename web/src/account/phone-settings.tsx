'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AuthError } from '@/auth/form-controls';
import { CodeField, PhoneField } from '@/auth/phone-fields';
import { useAuthSubmission } from '@/auth/use-auth-submission';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { AccountSettingsCard } from './settings-form';

export function PhoneSettings({
  phone,
  verified,
  sms,
}: {
  phone?: string | null;
  verified: boolean;
  sms: boolean | null;
}) {
  const router = useRouter();
  const [target, setTarget] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const verification = useAuthSubmission();
  const removal = useAuthSubmission();

  function submitPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const phoneNumber = target || String(data.get('phoneNumber')).trim();
    void verification.submit(target ? 'verify' : 'send', async () => {
      setNotice('');
      if (target) {
        await api.request('/api/v1/users/phone/change/confirm', 'post', {
          body: { phoneNumber, code: String(data.get('code')) },
        });
        setTarget('');
        setNotice('Phone number verified.');
        router.refresh();
      } else {
        await api.request('/api/v1/users/phone/change/request', 'post', {
          body: { phoneNumber },
        });
        setTarget(phoneNumber);
      }
    });
  }

  return (
    <AccountSettingsCard title="Account phone">
      {phone ? (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <p className="text-sm">
            {phone} · {verified ? 'Verified' : 'Unverified'}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={Boolean(verification.pending || removal.pending)}
            onClick={() => {
              removal.setError(undefined);
              setConfirmRemoval(true);
            }}
          >
            Remove phone
          </Button>
        </div>
      ) : (
        <p className="mb-4 text-sm text-gray-600">
          No phone number on your account.
        </p>
      )}
      {sms ? (
        <form method="post" onSubmit={submitPhone}>
          <fieldset
            disabled={Boolean(verification.pending || removal.pending)}
            className="space-y-4"
          >
            {target ? (
              <>
                <p className="text-sm text-gray-600">
                  Enter the code sent to {target}.
                </p>
                <CodeField />
              </>
            ) : (
              <PhoneField />
            )}
            <AuthError message={verification.error} />
            <div className="flex flex-wrap gap-2">
              <Button type="submit">
                {verification.pending
                  ? 'Submitting…'
                  : target
                    ? 'Verify phone'
                    : 'Send code'}
              </Button>
              {target && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    verification.setError(undefined);
                    setTarget('');
                  }}
                >
                  Start over
                </Button>
              )}
            </div>
          </fieldset>
        </form>
      ) : (
        <p className="text-sm text-gray-600">
          {sms === false
            ? 'SMS verification is unavailable because the SMS provider is not configured.'
            : 'SMS availability could not be checked. Reload this page to try again.'}
        </p>
      )}
      {notice && (
        <p role="status" className="mt-3 text-sm text-green-800">
          {notice}
        </p>
      )}
      {confirmRemoval && (
        <ConfirmationDialog
          title="Remove account phone?"
          description="You’ll need to verify a phone number again to use phone sign-in or SMS password recovery."
          label="Remove phone"
          busy={Boolean(removal.pending)}
          error={removal.error ?? ''}
          onClose={() => setConfirmRemoval(false)}
          onSubmit={(event) => {
            event.preventDefault();
            void removal.submit('remove', async () => {
              await api.request('/api/v1/users/phone', 'delete');
              setConfirmRemoval(false);
              setTarget('');
              verification.setError(undefined);
              setNotice('Phone number removed.');
              router.refresh();
            });
          }}
        />
      )}
    </AccountSettingsCard>
  );
}
