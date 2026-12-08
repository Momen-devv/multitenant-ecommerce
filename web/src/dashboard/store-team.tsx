'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { ApiError, api } from '@/lib/api/client';
import type { StoreInvitation, StoreMember } from '@/lib/api/contracts';
import { hasRole } from '@/lib/auth/roles';
import { SettingsCard } from './settings-card';
import {
  formatInvitationExpiry,
  invitationExpired,
  staffRoleLabel,
} from './store-invitation-display';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Table, TableBody, TableCell, TableHeader, TableRow } from './ui/table';

const staffRoles = ['manager', 'support'] as const;
const allRoles = ['owner', ...staffRoles] as const;
const cell = 'px-4 py-3 text-left';
const selectClass =
  'h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm';

type Confirmation = {
  label: string;
  title: string;
  description: string;
  success: string;
  submit: () => Promise<unknown>;
  leavesStore?: boolean;
};

export function StoreTeam({
  storeId,
  storeName,
  userId,
  members,
  invitations,
  canManageInvitations,
  canChangeRoles,
  now,
}: {
  storeId: string;
  storeName: string;
  userId: string;
  members: StoreMember[];
  invitations: StoreInvitation[];
  canManageInvitations: boolean;
  canChangeRoles: boolean;
  now: number;
}) {
  const router = useRouter();
  const [refreshing, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [feedback, setFeedback] = useState<{
    text: string;
    error?: boolean;
  } | null>(null);
  const busy = saving || refreshing;
  const headers = { 'x-expected-store-id': storeId };
  const owners = members.filter(({ role }) => hasRole(role, 'owner'));
  const isOnlyOwner = (member: StoreMember) =>
    owners.length === 1 && owners[0].id === member.id;
  const mustKeepOwnership = owners.length === 1 && owners[0].user.id === userId;

  async function run(
    submit: () => Promise<unknown>,
    success: string,
    leavesStore = false,
  ) {
    if (busy) return false;
    setSaving(true);
    setFeedback(null);
    try {
      await submit();
      if (leavesStore) {
        window.location.replace('/manage');
        return true;
      }
      setConfirmation(null);
      setFeedback({ text: success });
      startTransition(() => router.refresh());
      return true;
    } catch (error) {
      setFeedback({
        error: true,
        text:
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'Could not update the Store team. Try again.',
      });
      if (
        error instanceof ApiError &&
        [401, 403, 404, 409].includes(error.status)
      ) {
        startTransition(() => router.refresh());
      }
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const role = data.get('role');
    if (role !== 'manager' && role !== 'support') return;
    const sent = await run(
      () =>
        api.request('/api/v1/stores/me/invitations', 'post', {
          headers,
          body: { email: String(data.get('email')).trim(), role },
        }),
      'Invitation sent.',
    );
    if (sent) form.reset();
  }

  function changeRole(event: FormEvent<HTMLFormElement>, member: StoreMember) {
    event.preventDefault();
    const selected = new FormData(event.currentTarget).get('role');
    const role = allRoles.find((role) => role === selected);
    if (!role || role === member.role) return;
    void run(
      () =>
        api.request('/api/v1/stores/me/members/{memberId}/role', 'patch', {
          headers,
          params: { memberId: member.id },
          body: { role },
        }),
      'Role updated.',
    );
  }

  function confirmRemoval(member: StoreMember) {
    setFeedback(null);
    setConfirmation({
      label: 'Remove member',
      title: `Remove ${member.user.name}?`,
      description: `They will lose their staff access to ${storeName}.`,
      success: 'Member removed.',
      submit: () =>
        api.request('/api/v1/stores/me/members/{memberId}', 'delete', {
          headers,
          params: { memberId: member.id },
        }),
    });
  }

  function confirmRevocation(invitation: StoreInvitation) {
    setFeedback(null);
    setConfirmation({
      label: 'Revoke invitation',
      title: 'Revoke this invitation?',
      description: `${invitation.email} will no longer be able to join ${storeName} through this invitation.`,
      success: 'Invitation revoked.',
      submit: () =>
        api.request('/api/v1/stores/me/invitations/{invitationId}', 'delete', {
          headers,
          params: { invitationId: invitation.id },
        }),
    });
  }

  function confirmLeave() {
    setFeedback(null);
    setConfirmation({
      label: 'Leave Store',
      title: `Leave ${storeName}?`,
      description: 'You will lose your staff access to this Store.',
      success: 'You left the Store.',
      submit: () => api.request('/api/v1/stores/me/leave', 'post', { headers }),
      leavesStore: true,
    });
  }

  const feedbackMessage = feedback && (
    <p
      role={feedback.error ? 'alert' : 'status'}
      className={
        feedback.error ? 'text-sm text-red-700' : 'text-sm text-green-700'
      }
    >
      {feedback.text}
    </p>
  );

  return (
    <div className="mt-6 space-y-6">
      {!confirmation && feedbackMessage}
      <SettingsCard labelledBy="team-members">
        <h2 id="team-members" className="text-lg font-semibold">
          Members
        </h2>
        <div className="mt-4 overflow-x-auto">
          <Table className="text-sm">
            <TableHeader className="border-y bg-gray-50 text-gray-600">
              <TableRow>
                {[
                  'Member',
                  'Role',
                  ...(canManageInvitations ? ['Actions'] : []),
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    isHeader
                    scope="col"
                    className={cell}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-200">
              {members.map((member) => {
                const self = member.user.id === userId;
                const role = member.role;
                const removable =
                  !self &&
                  !isOnlyOwner(member) &&
                  (canChangeRoles || !hasRole(role, 'owner'));
                return (
                  <TableRow key={member.id}>
                    <TableCell className={cell}>
                      <p className="font-medium">
                        {member.user.name}
                        {self ? ' (you)' : ''}
                      </p>
                      <p className="text-gray-600">{member.user.email}</p>
                    </TableCell>
                    <TableCell className={cell}>
                      {staffRoleLabel(role)}
                    </TableCell>
                    {canManageInvitations && (
                      <TableCell className={cell}>
                        <div className="flex flex-wrap items-center gap-2">
                          {canChangeRoles && !isOnlyOwner(member) && (
                            <form
                              key={role}
                              onSubmit={(event) => changeRole(event, member)}
                              className="flex items-center gap-2"
                            >
                              <select
                                name="role"
                                aria-label={`Role for ${member.user.email}`}
                                defaultValue={role}
                                className={selectClass}
                                disabled={busy}
                              >
                                {!allRoles.some(
                                  (option) => option === role,
                                ) && (
                                  <option value={role} disabled>
                                    {staffRoleLabel(role)}
                                  </option>
                                )}
                                {allRoles.map((option) => (
                                  <option key={option} value={option}>
                                    {staffRoleLabel(option)}
                                  </option>
                                ))}
                              </select>
                              <Button
                                type="submit"
                                size="sm"
                                variant="outline"
                                disabled={busy}
                              >
                                Save role
                              </Button>
                            </form>
                          )}
                          {removable && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              aria-label={`Remove ${member.user.email}`}
                              onClick={() => confirmRemoval(member)}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </SettingsCard>

      {canManageInvitations && (
        <SettingsCard labelledBy="team-invitations">
          <h2 id="team-invitations" className="text-lg font-semibold">
            Invitations
          </h2>
          <form onSubmit={invite} className="mt-4">
            <fieldset
              disabled={busy}
              className="flex flex-wrap items-end gap-3"
            >
              <label className="grid min-w-0 gap-1.5 text-sm font-medium">
                Email address
                <Input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={320}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Staff role
                <select
                  name="role"
                  defaultValue="support"
                  className={selectClass}
                >
                  {staffRoles.map((role) => (
                    <option key={role} value={role}>
                      {staffRoleLabel(role)}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit">Send invitation</Button>
            </fieldset>
          </form>
          {invitations.length === 0 ? (
            <p className="mt-5 text-sm text-gray-600">
              No pending invitations.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <Table className="text-sm">
                <TableHeader className="border-y bg-gray-50 text-gray-600">
                  <TableRow>
                    {['Email', 'Role', 'Expires', 'Status', 'Actions'].map(
                      (heading) => (
                        <TableCell
                          key={heading}
                          isHeader
                          scope="col"
                          className={cell}
                        >
                          {heading}
                        </TableCell>
                      ),
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-200">
                  {invitations.map((invitation) => (
                    <TableRow key={invitation.id}>
                      <TableCell className={cell}>{invitation.email}</TableCell>
                      <TableCell className={cell}>
                        {staffRoleLabel(invitation.role)}
                      </TableCell>
                      <TableCell className={cell}>
                        <time dateTime={invitation.expiresAt}>
                          {formatInvitationExpiry(invitation.expiresAt)}
                        </time>
                      </TableCell>
                      <TableCell className={cell}>
                        {invitationExpired(invitation, now)
                          ? 'Expired'
                          : 'Pending'}
                      </TableCell>
                      <TableCell className={cell}>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          aria-label={`Revoke invitation for ${invitation.email}`}
                          onClick={() => confirmRevocation(invitation)}
                        >
                          Revoke
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </SettingsCard>
      )}

      <SettingsCard labelledBy="team-membership">
        <h2 id="team-membership" className="text-lg font-semibold">
          Your membership
        </h2>
        {mustKeepOwnership ? (
          <p className="mt-2 text-sm text-gray-600">
            Assign the Owner role to another member before changing your role or
            leaving this Store.
          </p>
        ) : (
          <Button
            variant="outline"
            disabled={busy}
            onClick={confirmLeave}
            className="mt-3"
          >
            Leave Store
          </Button>
        )}
      </SettingsCard>

      {confirmation && (
        <AlertDialog.Root
          open
          onOpenChange={(open) => {
            if (!open && !busy) {
              setConfirmation(null);
              setFeedback(null);
            }
          }}
        >
          <AlertDialog.Portal>
            <AlertDialog.Backdrop className="fixed inset-0 z-100 bg-black/50" />
            <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-101 w-[calc(100%-2rem)] max-w-md -translate-1/2 space-y-3 rounded-2xl bg-white p-6 shadow-theme-lg">
              <AlertDialog.Title className="text-lg font-semibold">
                {confirmation.title}
              </AlertDialog.Title>
              <AlertDialog.Description className="text-sm text-gray-600">
                {confirmation.description}
              </AlertDialog.Description>
              {feedbackMessage}
              <div className="flex justify-end gap-2">
                <AlertDialog.Close
                  disabled={busy}
                  render={<Button variant="outline" />}
                >
                  Cancel
                </AlertDialog.Close>
                <Button
                  variant="destructive"
                  disabled={busy}
                  onClick={() =>
                    void run(
                      confirmation.submit,
                      confirmation.success,
                      confirmation.leavesStore,
                    )
                  }
                >
                  {saving ? 'Saving…' : confirmation.label}
                </Button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      )}
    </div>
  );
}
