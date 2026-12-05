'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { SettingsCard } from '@/dashboard/settings-card';
import { Button } from '@/dashboard/ui/button';
import { Input } from '@/dashboard/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { ApiError, api } from '@/lib/api/client';
import type { PlatformUser, PlatformUserSession } from '@/lib/api/contracts';
import { hasRole } from '@/lib/auth/roles';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import {
  platformRoles,
  roleLabel,
  selectClass,
  tableCell,
  userDate,
} from './display';

type Confirmation = {
  label: string;
  description: string;
  allowDuration?: boolean;
  changesSession?: boolean;
  submit: (
    reason: string,
    expiresIn?: number,
  ) => Promise<{ body: { message: string } }>;
};

export function PlatformUserControls({
  user,
  sessions,
  self,
  banned,
}: {
  user: PlatformUser;
  sessions: PlatformUserSession[];
  self: boolean;
  banned: boolean;
}) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const params = { userId: user.id };
  const active = user.isActive !== false;

  function confirm(action: Confirmation) {
    setFeedback('');
    setError('');
    setConfirmation(action);
  }

  function changeRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = new FormData(event.currentTarget).get('role');
    const role = platformRoles.find((option) => option === selected);
    if (!role || role === (user.role || 'user')) return;
    confirm({
      label: 'Change role',
      description: `Replace the current platform role with ${roleLabel(role)}.`,
      submit: (reason) =>
        api.request('/api/v1/platform/users/{userId}/role', 'put', {
          params,
          body: { role, reason },
        }),
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!confirmation || busy) return;
    const data = new FormData(event.currentTarget);
    const reason = String(data.get('reason')).trim();
    const duration = data.get('expiresIn');
    const expiresIn = duration ? Number(duration) : undefined;
    if (reason.length < 10) {
      setError('Enter a reason of at least 10 characters.');
      return;
    }
    setError('');
    startTransition(async () => {
      try {
        const { body } = await confirmation.submit(reason, expiresIn);
        if (confirmation.changesSession) return;
        setConfirmation(null);
        setFeedback(body.message);
        router.refresh();
      } catch (failure) {
        setError(
          failure instanceof ApiError
            ? failure.message
            : confirmation.changesSession
              ? 'Could not start impersonation. Try again.'
              : 'Could not update the user. Try again.',
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <p
          role="status"
          className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          {feedback}
        </p>
      )}
      <SettingsCard labelledBy="user-name">
        <h1 id="user-name" className="break-words text-2xl font-semibold">
          {user.name}
        </h1>
        <p className="mt-1 break-all text-sm text-gray-600">
          {user.email}
          {self && ' (you)'}
        </p>
        <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-gray-600">User ID</dt>
            <dd className="break-all">{user.id}</dd>
          </div>
          <div>
            <dt className="text-gray-600">Platform role</dt>
            <dd>{roleLabel(user.role)}</dd>
          </div>
          <div>
            <dt className="text-gray-600">Email verification</dt>
            <dd>{user.emailVerified ? 'Verified' : 'Unverified'}</dd>
          </div>
          <div>
            <dt className="text-gray-600">Account status</dt>
            {banned ? (
              <dd className="text-red-700">Banned</dd>
            ) : (
              <dd>{active ? 'Active' : 'Deactivated'}</dd>
            )}
            {!active && user.deactivatedAt && (
              <dd>
                <time dateTime={user.deactivatedAt}>
                  {userDate(user.deactivatedAt)}
                </time>
              </dd>
            )}
          </div>
          <div>
            <dt className="text-gray-600">Ban status</dt>
            <dd>
              {banned ? 'Banned' : user.banned ? 'Ban expired' : 'No ban'}
            </dd>
            {user.banned && user.banExpires && (
              <dd>
                <time dateTime={user.banExpires}>
                  {userDate(user.banExpires)}
                </time>
              </dd>
            )}
            {user.banned && user.banReason && (
              <dd className="break-words">{user.banReason}</dd>
            )}
          </div>
          <div>
            <dt className="text-gray-600">Created</dt>
            <dd>
              <time dateTime={user.createdAt}>{userDate(user.createdAt)}</time>
            </dd>
          </div>
        </dl>
      </SettingsCard>

      <SettingsCard labelledBy="user-access">
        <h2 id="user-access" className="text-lg font-semibold">
          Account access
        </h2>
        {!self && (
          <form
            onSubmit={changeRole}
            key={user.role}
            className="mt-4 flex flex-wrap items-end gap-3"
          >
            <label className="grid gap-1.5 text-sm font-medium">
              Platform role
              <select
                name="role"
                className={selectClass}
                defaultValue={user.role || 'user'}
                disabled={busy}
              >
                {user.role &&
                  !platformRoles.some((role) => role === user.role) && (
                    <option value={user.role} disabled>
                      {roleLabel(user.role)}
                    </option>
                  )}
                {platformRoles.map((role) => (
                  <option key={role} value={role}>
                    {roleLabel(role)}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" variant="outline" disabled={busy}>
              Change role
            </Button>
          </form>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {!self &&
            active &&
            !banned &&
            !hasRole(user.role, 'platformSuperAdmin') && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  confirm({
                    label: 'Impersonate user',
                    description:
                      'Open the marketplace with this user’s permissions.',
                    changesSession: true,
                    submit: (reason) =>
                      api.request(
                        '/api/v1/platform/impersonation/{userId}',
                        'post',
                        {
                          params,
                          body: { reason },
                          reloadSessionAt: '/',
                        },
                      ),
                  })
                }
              >
                Impersonate user
              </Button>
            )}
          {banned ? (
            <Button
              variant="outline"
              disabled={busy}
              onClick={() =>
                confirm({
                  label: 'Unban user',
                  description: 'Clear the account ban.',
                  submit: (reason) =>
                    api.request(
                      '/api/v1/platform/users/{userId}/unban',
                      'post',
                      { params, body: { reason } },
                    ),
                })
              }
            >
              Unban user
            </Button>
          ) : (
            !self && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  confirm({
                    label: 'Ban user',
                    description: 'Block sign-in and revoke all sessions.',
                    allowDuration: true,
                    submit: (reason, expiresIn) =>
                      api.request(
                        '/api/v1/platform/users/{userId}/ban',
                        'post',
                        { params, body: { reason, expiresIn } },
                      ),
                  })
                }
              >
                Ban user
              </Button>
            )
          )}
          {active ? (
            !self && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() =>
                  confirm({
                    label: 'Deactivate user',
                    description: 'Disable the account and revoke all sessions.',
                    submit: (reason) =>
                      api.request(
                        '/api/v1/platform/users/{userId}/deactivate',
                        'post',
                        { params, body: { reason } },
                      ),
                  })
                }
              >
                Deactivate user
              </Button>
            )
          ) : (
            <Button
              variant="outline"
              disabled={busy}
              onClick={() =>
                confirm({
                  label: 'Reactivate user',
                  description: 'Restore the account to active status.',
                  submit: (reason) =>
                    api.request(
                      '/api/v1/platform/users/{userId}/reactivate',
                      'post',
                      { params, body: { reason } },
                    ),
                })
              }
            >
              Reactivate user
            </Button>
          )}
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              confirm({
                label: 'Request password reset',
                description:
                  'Request a password reset link for this email address.',
                submit: (reason) =>
                  api.request(
                    '/api/v1/platform/users/{userId}/password-reset',
                    'post',
                    { params, body: { reason } },
                  ),
              })
            }
          >
            Request password reset
          </Button>
        </div>
      </SettingsCard>

      <SettingsCard labelledBy="user-sessions">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="user-sessions" className="text-lg font-semibold">
            Sessions
          </h2>
          {sessions.length > 0 && (
            <Button
              variant="outline"
              disabled={busy}
              onClick={() =>
                confirm({
                  label: 'Revoke all sessions',
                  description:
                    'Sign this user out of all their active sessions.',
                  submit: (reason) =>
                    api.request(
                      '/api/v1/platform/users/{userId}/sessions',
                      'delete',
                      { params, body: { reason } },
                    ),
                })
              }
            >
              Revoke all sessions
            </Button>
          )}
        </div>
        {sessions.length ? (
          <div className="mt-4 overflow-x-auto">
            <Table className="text-sm">
              <TableHeader className="border-y bg-gray-50 text-gray-600">
                <TableRow>
                  {['Session', 'Created', 'Expires', 'Actions'].map(
                    (heading) => (
                      <TableCell
                        key={heading}
                        isHeader
                        scope="col"
                        className={tableCell}
                      >
                        {heading}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-200">
                {sessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell className={tableCell}>
                      <p className="break-all font-medium">{session.id}</p>
                      {session.userAgent && (
                        <p className="max-w-sm break-words text-gray-600">
                          {session.userAgent}
                        </p>
                      )}
                      {session.ipAddress && (
                        <p className="text-gray-600">{session.ipAddress}</p>
                      )}
                    </TableCell>
                    <TableCell className={tableCell}>
                      <time dateTime={session.createdAt}>
                        {userDate(session.createdAt)}
                      </time>
                    </TableCell>
                    <TableCell className={tableCell}>
                      <time dateTime={session.expiresAt}>
                        {userDate(session.expiresAt)}
                      </time>
                    </TableCell>
                    <TableCell className={tableCell}>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        aria-label={`Revoke session ${session.id}`}
                        onClick={() =>
                          confirm({
                            label: 'Revoke session',
                            description: `Sign this user out of session ${session.id}.`,
                            submit: (reason) =>
                              api.request(
                                '/api/v1/platform/users/{userId}/sessions/{sessionId}',
                                'delete',
                                {
                                  params: { ...params, sessionId: session.id },
                                  body: { reason },
                                },
                              ),
                          })
                        }
                      >
                        Revoke
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-600">No active sessions.</p>
        )}
      </SettingsCard>

      {confirmation && (
        <ConfirmationDialog
          title={`${confirmation.label}?`}
          description={`${user.name} (${user.email}). ${confirmation.description}`}
          label={confirmation.label}
          busy={busy}
          error={error}
          onClose={() => setConfirmation(null)}
          onSubmit={submit}
        >
          <label className="grid gap-1.5 text-sm font-medium">
            Reason (10–500 characters)
            <Input name="reason" required minLength={10} maxLength={500} />
          </label>
          {confirmation.allowDuration && (
            <label className="grid gap-1.5 text-sm font-medium">
              Duration in seconds (leave blank for a permanent ban)
              <Input
                name="expiresIn"
                type="number"
                min={60}
                max={31536000}
                step={1}
              />
            </label>
          )}
        </ConfirmationDialog>
      )}
    </div>
  );
}
