'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { authHref } from '@/lib/auth/navigation';
import { Button } from './ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from './ui/field';
import { Input } from './ui/input';

type Settings = components['schemas']['StoreCheckoutSettingsResponseDto'];

export function StoreCheckoutSettings({
  settings,
  storeId,
  storeName,
  canEdit,
}: {
  settings: Settings;
  storeId: string;
  storeName: string;
  canEdit: boolean;
}) {
  const [saved, setSaved] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [didSave, setDidSave] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [needsReload, setNeedsReload] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || needsReload || !canEdit) return;

    const fields = new FormData(event.currentTarget);
    const deliveryCountries = String(fields.get('deliveryCountries') ?? '')
      .toUpperCase()
      .split(/[\s,]+/)
      .filter(Boolean);

    setSaving(true);
    setDidSave(false);
    setErrors([]);
    try {
      const { body } = await api.request(
        '/api/v1/stores/me/checkout-settings',
        'put',
        {
          headers: { 'x-expected-store-id': storeId },
          body: {
            version: saved.version,
            shippingFee: Number(fields.get('shippingFee')),
            deliveryCountries: [...new Set(deliveryCountries)],
            shippingPolicy:
              String(fields.get('shippingPolicy') ?? '').trim() || null,
            cashOnDeliveryEnabled: fields.has('cashOnDeliveryEnabled'),
            onlineEnabled: fields.has('onlineEnabled'),
          },
        },
      );
      if (!body.data) throw new Error('Missing checkout settings');
      setSaved(body.data);
      setDidSave(true);
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'unauthenticated') {
        window.location.replace(
          authHref('/sign-in', '/manage/settings/checkout'),
        );
        return;
      }
      if (error instanceof ApiError && error.status === 409) {
        setNeedsReload(true);
      }
      setErrors(
        error instanceof ApiError
          ? error.messages.length
            ? error.messages
            : [error.message]
          : ['Could not confirm the save. Try again.'],
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={save}
      className="mt-6 max-w-xl space-y-5 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
    >
      <div>
        <h2 className="text-lg font-semibold">{storeName}</h2>
        <p className="mt-1 text-sm text-gray-600">
          Shoppers can see your delivery countries, shipping fee, policy, and
          available payment methods on your storefront.
        </p>
        {!canEdit && (
          <p className="mt-1 text-sm text-gray-600">
            Only the Store owner can edit these settings.
          </p>
        )}
      </div>
      <fieldset
        key={saved.version}
        disabled={!canEdit || saving || needsReload}
        className="space-y-4"
      >
        <legend className="sr-only">Delivery and payment configuration</legend>
        <Field>
          <FieldLabel>
            Shipping fee ({saved.currency.toUpperCase()} cents)
          </FieldLabel>
          <Input
            name="shippingFee"
            type="number"
            min={0}
            max={1_000_000}
            step={1}
            required
            defaultValue={saved.shippingFee}
          />
        </Field>
        <Field>
          <FieldLabel>Delivery countries</FieldLabel>
          <Input
            name="deliveryCountries"
            defaultValue={saved.deliveryCountries.join(', ')}
            aria-describedby="delivery-countries-help"
          />
          <FieldDescription id="delivery-countries-help">
            Enter two-letter country codes such as EG, US. At least one country
            is required to enable payments.
          </FieldDescription>
        </Field>
        <Field controlId="shipping-policy">
          <FieldLabel>Shipping policy (optional)</FieldLabel>
          <textarea
            id="shipping-policy"
            name="shippingPolicy"
            rows={4}
            maxLength={2000}
            defaultValue={saved.shippingPolicy ?? ''}
            className="rounded-[10px] border border-gray-300 px-4 py-2.5 text-sm disabled:bg-gray-100/50"
          />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            name="cashOnDeliveryEnabled"
            type="checkbox"
            defaultChecked={saved.cashOnDeliveryEnabled}
            className="size-4 accent-brand-600"
          />
          Enable cash on delivery
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            name="onlineEnabled"
            type="checkbox"
            defaultChecked={saved.onlineEnabled}
            aria-describedby="stripe-readiness"
            className="size-4 accent-brand-600"
          />
          Enable online payments
        </label>
      </fieldset>
      <p id="stripe-readiness" className="text-sm text-gray-600">
        {saved.onlineReady
          ? 'Stripe is ready to accept payments.'
          : 'Stripe is not ready to accept payments.'}{' '}
        <Link
          href="/manage/settings/payments"
          className="font-medium text-brand-600 hover:underline"
        >
          View payment account
        </Link>
      </p>
      <FieldError errors={errors.map((message) => ({ message }))} />
      {didSave && (
        <p role="status" className="text-sm text-green-700">
          Checkout settings saved.
        </p>
      )}
      {needsReload ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Discard edits and reload
        </Button>
      ) : (
        canEdit && (
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save checkout settings'}
          </Button>
        )
      )}
    </form>
  );
}
