'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { StoreProfile } from '@/lib/api/contracts';
import { authHref } from '@/lib/auth/navigation';
import { SettingsCard } from './settings-card';
import { StoreProfileFields } from './store-profile-fields';
import { storeStatusLabel } from './store-status';
import { Button } from './ui/button';
import { Field, FieldError, FieldLabel } from './ui/field';
import { Input } from './ui/input';

const panel = 'rounded-2xl border border-gray-200 bg-white p-4 sm:p-6';
const actions = {
  profile: 'Store profile saved.',
  moderation: 'Comment moderation setting saved.',
  logo: 'Store logo uploaded.',
  close: 'Store closed.',
};
type Action = keyof typeof actions;

export function StoreSettings({ store }: { store: StoreProfile }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [submitting, setSubmitting] = useState<Action>();
  const [feedback, setFeedback] = useState<{
    action: Action;
    errors: string[];
  }>();
  const busy = Boolean(submitting) || refreshing;
  const editable = store.status === 'active';

  async function submit(event: FormEvent<HTMLFormElement>, action: Action) {
    event.preventDefault();
    if (busy || !editable) return;

    const form = event.currentTarget;
    const body = new FormData(form);
    if (action === 'close' && body.get('confirm') !== 'on') return;

    setSubmitting(action);
    setFeedback(undefined);
    try {
      switch (action) {
        case 'profile':
          await api.request('/api/v1/stores/me', 'patch', {
            body: {
              name: String(body.get('name') ?? '').trim(),
              description: String(body.get('description') ?? '').trim(),
            },
          });
          break;
        case 'moderation':
          await api.request('/api/v1/stores/me', 'patch', {
            body: {
              aiCommentModerationEnabled:
                body.get('aiCommentModerationEnabled') === 'on',
            },
          });
          break;
        case 'logo':
          await api.request('/api/v1/stores/me/logo', 'post', { body });
          form.reset();
          break;
        case 'close':
          await api.request('/api/v1/stores/me/close', 'post', {
            body: { reason: String(body.get('reason') ?? '').trim() },
          });
          break;
      }
      setFeedback({ action, errors: [] });
      startRefresh(() => router.refresh());
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'unauthenticated') {
        window.location.replace(authHref('/sign-in', '/manage/settings/store'));
        return;
      }
      setFeedback({
        action,
        errors:
          error instanceof ApiError
            ? error.messages.length
              ? error.messages
              : [error.message]
            : ['Could not save the change. Try again.'],
      });
    } finally {
      setSubmitting(undefined);
    }
  }

  function errorsFor(action: Action) {
    const errors = feedback?.action === action ? feedback.errors : [];
    return <FieldError errors={errors.map((message) => ({ message }))} />;
  }

  return (
    <div className="mt-6 grid max-w-3xl gap-6">
      <SettingsCard labelledBy="store-name">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="store-name" className="text-lg font-semibold">
            {store.name}
          </h2>
          {editable && store.slug && (
            <Link
              href={`/stores/${encodeURIComponent(store.slug)}`}
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              View storefront
            </Link>
          )}
        </div>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-gray-600">Status</dt>
          <dd>{storeStatusLabel(store.status)}</dd>
          <dt className="text-gray-600">Slug</dt>
          <dd className="break-all">{store.slug}</dd>
          <dt className="text-gray-600">Currency</dt>
          <dd>{store.defaultCurrency.toUpperCase()}</dd>
        </dl>
        {!editable && store.description && (
          <p className="mt-4 text-sm break-words whitespace-pre-wrap text-gray-700">
            {store.description}
          </p>
        )}
        {feedback && !feedback.errors.length && (
          <p role="status" className="mt-4 text-sm text-green-700">
            {actions[feedback.action]}
          </p>
        )}
      </SettingsCard>

      {editable && (
        <form
          method="post"
          onSubmit={(event) => submit(event, 'profile')}
          className={panel}
        >
          <fieldset disabled={busy} className="space-y-4">
            <legend className="text-lg font-semibold">Store profile</legend>
            <StoreProfileFields
              key={JSON.stringify([store.name, store.description])}
              store={store}
            />
            {errorsFor('profile')}
            <Button type="submit">
              {submitting === 'profile' ? 'Saving…' : 'Save profile'}
            </Button>
          </fieldset>
        </form>
      )}

      {editable && (
        <form
          method="post"
          onSubmit={(event) => submit(event, 'moderation')}
          className={panel}
        >
          <fieldset disabled={busy} className="space-y-4">
            <legend className="text-lg font-semibold">
              AI comment moderation
            </legend>
            <label className="flex items-start gap-2 text-sm text-gray-700">
              <input
                key={String(store.aiCommentModerationEnabled)}
                name="aiCommentModerationEnabled"
                type="checkbox"
                defaultChecked={store.aiCommentModerationEnabled}
                aria-describedby="comment-moderation-help"
                className="mt-0.5 size-4 accent-brand-600"
              />
              Use Jev to check product comments before publishing
            </label>
            <p id="comment-moderation-help" className="text-sm text-gray-600">
              When this is off, new and edited comments are published without a
              Jev check.
            </p>
            {errorsFor('moderation')}
            <Button type="submit">
              {submitting === 'moderation'
                ? 'Saving…'
                : 'Save comment moderation'}
            </Button>
          </fieldset>
        </form>
      )}

      <section className={panel} aria-labelledby="store-logo">
        <h2 id="store-logo" className="text-lg font-semibold">
          Store logo
        </h2>
        {store.logo ? (
          <Image
            src={store.logo}
            alt={`${store.name} logo`}
            width={96}
            height={96}
            unoptimized
            className="mt-4 size-24 rounded-lg border border-gray-200 object-contain"
          />
        ) : (
          <p className="mt-3 text-sm text-gray-600">No logo uploaded.</p>
        )}
        {editable && (
          <form
            method="post"
            encType="multipart/form-data"
            onSubmit={(event) => submit(event, 'logo')}
          >
            <fieldset disabled={busy} className="mt-4 space-y-4">
              <Field>
                <FieldLabel>Choose a logo</FieldLabel>
                <Input
                  name="logo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  aria-describedby="store-logo-help"
                />
                <p id="store-logo-help" className="text-sm text-gray-600">
                  JPEG, PNG, or WebP, up to 5 MB.
                </p>
              </Field>
              {errorsFor('logo')}
              <Button type="submit" variant="outline">
                {submitting === 'logo' ? 'Uploading…' : 'Upload logo'}
              </Button>
            </fieldset>
          </form>
        )}
      </section>

      {editable && (
        <form
          method="post"
          onSubmit={(event) => submit(event, 'close')}
          className={panel}
        >
          <fieldset disabled={busy} className="space-y-4">
            <legend className="text-lg font-semibold">Close Store</legend>
            <p className="text-sm text-gray-600">
              Permanently close {store.name} and take its storefront offline.
            </p>
            <Field>
              <FieldLabel>Reason for closure</FieldLabel>
              <Input name="reason" required minLength={10} maxLength={500} />
            </Field>
            <label className="flex items-start gap-2 text-sm text-gray-700">
              <input
                name="confirm"
                type="checkbox"
                required
                className="mt-0.5 size-4 accent-brand-600"
              />
              I confirm I want to permanently close this Store.
            </label>
            {errorsFor('close')}
            <Button type="submit" variant="destructive">
              {submitting === 'close' ? 'Closing…' : 'Close Store'}
            </Button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
