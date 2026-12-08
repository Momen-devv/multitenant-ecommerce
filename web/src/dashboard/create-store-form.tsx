'use client';

import { useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { StoreProfile } from '@/lib/api/contracts';
import { authHref } from '@/lib/auth/navigation';
import { StoreProfileFields } from './store-profile-fields';
import { Button } from './ui/button';
import { FieldError } from './ui/field';

export function CreateStoreForm() {
  const [createdStore, setCreatedStore] = useState<StoreProfile>();
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);

  async function activateStore(store: StoreProfile) {
    await api.request('/api/v1/stores/organization/set-active', 'post', {
      body: { organizationId: store.organizationId },
    });
    window.location.replace('/manage/settings/store');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessages([]);
    let store = createdStore;

    try {
      if (!store) {
        const form = new FormData(event.currentTarget);
        const { body } = await api.request('/api/v1/stores', 'post', {
          body: {
            name: String(form.get('name') ?? '').trim(),
            slug: String(form.get('slug') ?? '').trim() || undefined,
            description:
              String(form.get('description') ?? '').trim() || undefined,
            currency: 'usd',
          },
        });
        store = body.data;
        setCreatedStore(store);
      }

      await activateStore(store);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.kind === 'unauthenticated' &&
        !store
      ) {
        window.location.replace(authHref('/sign-in', '/manage'));
        return;
      }
      setMessages(
        error instanceof ApiError
          ? error.messages.length
            ? error.messages
            : [error.message]
          : [
              store
                ? 'Could not open the Store. Try again.'
                : 'Could not create the Store. Try again.',
            ],
      );
      setPending(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={submit}
      className="mt-6 max-w-xl rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
      aria-busy={pending}
    >
      <fieldset disabled={pending} className="space-y-4">
        <legend className="text-lg font-semibold">Create a Store</legend>
        {createdStore ? (
          <p className="text-sm text-gray-600">
            {createdStore.name} was created. Its organization slug is{' '}
            <strong>{createdStore.slug}</strong>.
          </p>
        ) : (
          <StoreProfileFields />
        )}
        <FieldError errors={messages.map((message) => ({ message }))} />
        <Button type="submit">
          {createdStore
            ? pending
              ? 'Opening Store…'
              : 'Retry opening Store'
            : pending
              ? 'Creating Store…'
              : 'Create Store'}
        </Button>
      </fieldset>
    </form>
  );
}
