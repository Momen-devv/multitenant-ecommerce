'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthError } from '@/auth/form-controls';
import {
  socialProviders,
  type SocialAvailability,
  type SocialProvider,
} from '@/auth/social-providers';
import { useAuthSubmission } from '@/auth/use-auth-submission';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import type { LinkedAccount } from '@/lib/api/contracts';
import { AccountSettingsCard } from './settings-form';

export function LinkedAccounts({
  accounts,
  available,
  linkFailed,
}: {
  accounts: LinkedAccount[];
  available: SocialAvailability;
  linkFailed: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<LinkedAccount>();
  const [notice, setNotice] = useState('');
  const [showLinkFailure, setShowLinkFailure] = useState(linkFailed);
  const linking = useAuthSubmission();
  const unlinking = useAuthSubmission();

  function link(provider: SocialProvider) {
    setShowLinkFailure(false);
    setNotice('');
    void linking.submit(provider, async () => {
      const callbackURL = new URL('/account/security', window.location.origin)
        .href;
      const { body } = await api.request('/api/v1/auth/link-social', 'post', {
        body: {
          provider,
          callbackURL,
          errorCallbackURL: callbackURL,
          disableRedirect: true,
        },
      });
      if (!body.url) throw new Error('Missing provider URL.');
      window.location.assign(body.url);
    });
  }

  return (
    <AccountSettingsCard title="Linked social accounts">
      <ul className="space-y-4">
        {socialProviders.map(([provider, label]) => {
          const linked = accounts.filter(
            ({ providerId }) => providerId === provider,
          );
          return (
            <li key={provider} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">{label}</p>
                {available?.[provider] && linked.length === 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={Boolean(linking.pending)}
                    onClick={() => link(provider)}
                  >
                    {linking.pending === provider
                      ? 'Connecting…'
                      : `Link ${label}`}
                  </Button>
                )}
              </div>
              {available?.[provider] === false && (
                <p className="text-sm text-gray-600">
                  {label} is unavailable because it is not configured.
                </p>
              )}
              {linked.map((account, index) => (
                <div
                  key={account.id}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <p className="text-sm text-gray-600">
                    {linked.length > 1
                      ? `Linked account ${index + 1}`
                      : 'Linked'}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={accounts.length <= 1 || Boolean(linking.pending)}
                    onClick={() => {
                      setNotice('');
                      unlinking.setError(undefined);
                      setSelected(account);
                    }}
                  >
                    Unlink {label}
                  </Button>
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      {!available && (
        <p className="mt-3 text-sm text-gray-600">
          Provider availability could not be checked. Reload this page to try
          again.
        </p>
      )}
      {accounts.length === 1 && accounts[0].providerId !== 'credential' && (
        <p className="mt-3 text-sm text-gray-600">
          Add another sign-in method before unlinking your only account.
        </p>
      )}
      <div className="mt-3">
        <AuthError
          message={
            linking.error ??
            (showLinkFailure
              ? 'The provider could not be linked. Check that the provider account uses the same email address, then try again.'
              : undefined)
          }
        />
        {notice && (
          <p role="status" className="text-sm text-green-800">
            {notice}
          </p>
        )}
      </div>
      {selected && (
        <ConfirmationDialog
          title="Unlink this account?"
          description="You will no longer be able to sign in using this linked account."
          label="Unlink account"
          busy={Boolean(unlinking.pending)}
          error={unlinking.error ?? ''}
          onClose={() => setSelected(undefined)}
          onSubmit={(event) => {
            event.preventDefault();
            void unlinking.submit('unlink', async () => {
              const { providerId, accountId } = selected;
              await api.request('/api/v1/auth/unlink-account', 'post', {
                body: { providerId, accountId },
              });
              setSelected(undefined);
              setNotice('Account unlinked.');
              router.refresh();
            });
          }}
        />
      )}
    </AccountSettingsCard>
  );
}
