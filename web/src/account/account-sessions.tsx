'use client';

import { useEffect, useState } from 'react';
import { AuthError } from '@/auth/form-controls';
import { useAuthSubmission } from '@/auth/use-auth-submission';
import { Button } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import type { AccountSession } from '@/lib/api/contracts';
import { AccountSettingsCard } from './settings-form';

export function AccountSessions({ currentId }: { currentId: string }) {
  const [sessions, setSessions] = useState<AccountSession[]>();
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [notice, setNotice] = useState('');
  const { pending, error, submit } = useAuthSubmission();

  useEffect(() => {
    const controller = new AbortController();
    void api
      .request('/api/v1/auth/list-sessions', 'get', {
        signal: controller.signal,
      })
      .then(({ body }) => {
        if (!controller.signal.aborted) setSessions(body);
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError(true);
      });
    return () => controller.abort();
  }, [loadAttempt]);

  function revoke(session: AccountSession) {
    void submit(session.id, async () => {
      setNotice('');
      await api.request('/api/v1/auth/revoke-session', 'post', {
        body: { token: session.token },
      });
      setSessions((items) => items?.filter(({ id }) => id !== session.id));
      setNotice('Session revoked.');
    });
  }

  return (
    <AccountSettingsCard title="Active sessions">
      {loadError ? (
        <div className="space-y-3">
          <AuthError message="Active sessions could not be loaded." />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setLoadError(false);
              setLoadAttempt((attempt) => attempt + 1);
            }}
          >
            Try again
          </Button>
        </div>
      ) : sessions ? (
        <div className="space-y-4">
          {sessions.length === 0 ? (
            <p className="text-sm text-gray-600">No active sessions found.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-start justify-between gap-2 py-3"
                >
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-medium">
                      {session.id === currentId
                        ? 'Current session'
                        : 'Other session'}
                    </p>
                    <p className="break-all text-gray-600">
                      {session.userAgent || 'Unknown device'}
                    </p>
                    <p className="text-gray-600">
                      Expires{' '}
                      <time dateTime={session.expiresAt}>
                        {new Date(session.expiresAt).toLocaleString()}
                      </time>
                    </p>
                  </div>
                  {session.id !== currentId && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={Boolean(pending)}
                      onClick={() => revoke(session)}
                    >
                      {pending === session.id ? 'Revoking…' : 'Revoke'}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
          {sessions.some(({ id }) => id !== currentId) && (
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(pending)}
              onClick={() =>
                void submit('others', async () => {
                  setNotice('');
                  await api.request(
                    '/api/v1/auth/revoke-other-sessions',
                    'post',
                  );
                  setSessions((items) =>
                    items?.filter(({ id }) => id === currentId),
                  );
                  setNotice('Other sessions revoked.');
                })
              }
            >
              {pending === 'others' ? 'Revoking…' : 'Revoke other sessions'}
            </Button>
          )}
          <AuthError message={error} />
          {notice && (
            <p role="status" className="text-sm text-green-800">
              {notice}
            </p>
          )}
        </div>
      ) : (
        <p role="status" className="text-sm text-gray-600">
          Loading sessions…
        </p>
      )}
    </AccountSettingsCard>
  );
}
