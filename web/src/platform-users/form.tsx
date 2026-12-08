'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { SettingsCard } from '@/dashboard/settings-card';
import { Button, buttonVariants } from '@/dashboard/ui/button';
import { Input } from '@/dashboard/ui/input';
import { ApiError, api } from '@/lib/api/client';
import type { PlatformUser } from '@/lib/api/contracts';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import {
  platformRoles,
  roleLabel,
  selectClass,
  usersHref,
  usersPath,
  type usersQuery,
} from './display';

export function PlatformUserForm({
  user,
  backHref,
  query,
}: {
  user?: PlatformUser;
  backHref: string;
  query: ReturnType<typeof usersQuery>;
}) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    email: string;
    name: string;
    save: () => void;
  } | null>(null);
  const title = user ? 'Edit user' : 'Create user';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name')).trim();
    const email = String(data.get('email')).trim();
    const reason = String(data.get('reason')).trim();
    setError('');
    if (name.length < 3 || reason.length < 10) {
      setError(
        'Enter a name of at least 3 characters and a reason of at least 10 characters.',
      );
      return;
    }
    if (user && name === user.name && email === user.email) {
      setError('Change the name or email before saving.');
      return;
    }
    const role =
      data.get('role') === 'platformSuperAdmin' ? 'platformSuperAdmin' : 'user';
    const password = String(data.get('password') ?? '');
    const save = () => saveUser({ name, email, reason, role, password });
    if (!user && role === 'platformSuperAdmin') {
      setConfirmation({ email, name, save });
      return;
    }
    save();
  }

  function saveUser({
    name,
    email,
    reason,
    role,
    password,
  }: {
    name: string;
    email: string;
    reason: string;
    role: (typeof platformRoles)[number];
    password: string;
  }) {
    if (busy) return;
    setError('');
    startTransition(async () => {
      try {
        if (user) {
          await api.request('/api/v1/platform/users/{userId}', 'patch', {
            params: { userId: user.id },
            body: {
              ...(name !== user.name && { name }),
              ...(email !== user.email && { email }),
              reason,
            },
          });
          router.replace(backHref);
        } else {
          const { body } = await api.request('/api/v1/platform/users', 'post', {
            body: { name, email, password, role, reason },
          });
          router.replace(usersHref(`${usersPath}/${body.data.user.id}`, query));
        }
        setConfirmation(null);
        router.refresh();
      } catch (failure) {
        setError(
          failure instanceof ApiError
            ? failure.message
            : 'Could not save the user. Try again.',
        );
      }
    });
  }

  return (
    <SettingsCard labelledBy="user-form-title" className="max-w-2xl">
      <h1 id="user-form-title" className="text-2xl font-semibold">
        {title}
      </h1>
      {user && (
        <p className="mt-1 break-all text-sm text-gray-600">
          {user.name} · {user.email}
        </p>
      )}
      <form method="post" className="mt-5" onSubmit={submit}>
        <fieldset disabled={busy} className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Name
            <Input
              name="name"
              required
              minLength={3}
              maxLength={100}
              defaultValue={user?.name}
              autoComplete="off"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Email
            <Input
              name="email"
              type="email"
              required
              maxLength={320}
              defaultValue={user?.email}
              autoComplete="off"
            />
          </label>
          {!user && (
            <>
              <label className="grid gap-1.5 text-sm font-medium">
                Initial password
                <Input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Platform role
                <select name="role" className={selectClass} defaultValue="user">
                  {platformRoles.map((role) => (
                    <option key={role} value={role}>
                      {roleLabel(role)}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <label className="grid gap-1.5 text-sm font-medium">
            Reason (10–500 characters)
            <Input name="reason" required minLength={10} maxLength={500} />
          </label>
          {!confirmation && error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit">
              {busy ? 'Saving…' : user ? 'Save changes' : 'Create user'}
            </Button>
            <Link
              className={buttonVariants({ variant: 'outline' })}
              href={backHref}
              prefetch={false}
            >
              Cancel
            </Link>
          </div>
        </fieldset>
      </form>
      {confirmation && (
        <ConfirmationDialog
          title="Create a platform super admin?"
          description={`Grant full platform access to ${confirmation.name} (${confirmation.email}).`}
          label="Create super admin"
          busy={busy}
          error={error}
          onClose={() => {
            setConfirmation(null);
            setError('');
          }}
          onSubmit={(event) => {
            event.preventDefault();
            confirmation.save();
          }}
        />
      )}
    </SettingsCard>
  );
}
