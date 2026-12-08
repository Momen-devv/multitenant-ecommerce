'use client';

import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { AuthError } from '@/auth/form-controls';
import { useAuthSubmission } from '@/auth/use-auth-submission';
import { SettingsCard } from '@/dashboard/settings-card';
import { Button } from '@/dashboard/ui/button';

export function AccountSettingsCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const headingId = useId();
  return (
    <SettingsCard labelledBy={headingId}>
      <h2 id={headingId} className="mb-4 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </SettingsCard>
  );
}

export function AccountSettingsForm({
  label,
  onSave,
  children,
  reset = false,
}: {
  label: string;
  onSave: (data: FormData) => Promise<string>;
  children: ReactNode;
  reset?: boolean;
}) {
  const { pending, error, submit } = useAuthSubmission();
  const [notice, setNotice] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    void submit('save', async () => {
      setNotice('');
      setNotice(await onSave(data));
      if (reset) form.reset();
    });
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      <fieldset disabled={Boolean(pending)} className="space-y-4">
        {children}
        <AuthError message={error} />
        {notice && (
          <p role="status" className="text-sm text-green-800">
            {notice}
          </p>
        )}
        <Button type="submit">{pending ? 'Saving…' : label}</Button>
      </fieldset>
    </form>
  );
}
