'use client';

import { useRef, useState, type FormEvent, type ComponentProps } from 'react';
import { Button } from '@/dashboard/ui/button';
import { Field, FieldError, FieldLabel } from '@/dashboard/ui/field';
import { Input } from '@/dashboard/ui/input';
import { api, ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import type { SavedAddress } from './address-details';

type AddressInput = components['schemas']['UpdateAddressDto'];
type AddressField = keyof AddressInput;

const fields: ({ name: AddressField; label: string } & ComponentProps<
  typeof Input
>)[] = [
  {
    name: 'label',
    label: 'Address label',
    placeholder: 'Home',
    required: true,
    maxLength: 100,
  },
  {
    name: 'recipientName',
    label: 'Recipient name',
    autoComplete: 'shipping name',
    required: true,
    maxLength: 200,
  },
  {
    name: 'recipientPhone',
    label: 'Delivery phone',
    type: 'tel',
    autoComplete: 'shipping tel',
    placeholder: '+201234567890',
    pattern: '\\+[1-9][0-9]{1,14}',
    title: 'Use a plus sign followed by the country code and phone number.',
    required: true,
  },
  {
    name: 'addressLine1',
    label: 'Address line 1',
    autoComplete: 'shipping address-line1',
    required: true,
    maxLength: 200,
  },
  {
    name: 'addressLine2',
    label: 'Address line 2 (optional)',
    autoComplete: 'shipping address-line2',
    maxLength: 200,
  },
  {
    name: 'city',
    label: 'City',
    autoComplete: 'shipping address-level2',
    required: true,
    maxLength: 100,
  },
  {
    name: 'region',
    label: 'Region (optional)',
    autoComplete: 'shipping address-level1',
    maxLength: 100,
  },
  {
    name: 'postalCode',
    label: 'Postal code (optional)',
    autoComplete: 'shipping postal-code',
    maxLength: 32,
  },
  {
    name: 'countryCode',
    label: 'Country code',
    autoComplete: 'shipping country',
    placeholder: 'EG',
    pattern: '[A-Za-z]{2}',
    title: 'Enter a two-letter country code.',
    required: true,
  },
];

export function AddressForm({
  address,
  onSaved,
  onCancel,
}: {
  address?: SavedAddress;
  onSaved: (address: SavedAddress) => void;
  onCancel: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const attempt = useRef<{ payload: string; key: string } | null>(null);

  function createAddress(
    input: Omit<components['schemas']['CreateAddressDto'], 'isDefault'>,
  ) {
    const payload = JSON.stringify(input);
    if (attempt.current?.payload !== payload) {
      attempt.current = { payload, key: crypto.randomUUID() };
    }
    return api.request('/api/v1/users/addresses', 'post', {
      body: { ...input, isDefault: false },
      headers: { 'Idempotency-Key': attempt.current.key },
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = new FormData(event.currentTarget);
    const value = (name: AddressField) => String(form.get(name) ?? '').trim();
    const input = {
      label: value('label'),
      recipientName: value('recipientName'),
      recipientPhone: value('recipientPhone'),
      addressLine1: value('addressLine1'),
      addressLine2: value('addressLine2') || null,
      city: value('city'),
      region: value('region') || null,
      postalCode: value('postalCode') || null,
      countryCode: value('countryCode').toUpperCase(),
    };

    setSaving(true);
    setMessages([]);
    try {
      const { body } = address
        ? await api.request('/api/v1/users/addresses/{addressId}', 'patch', {
            body: input,
            params: { addressId: address.id },
          })
        : await createAddress(input);
      if (!body.data) throw new Error('Missing saved address');
      onSaved(body.data);
    } catch (error) {
      setMessages(
        error instanceof ApiError
          ? error.messages.length
            ? error.messages
            : [error.message]
          : ['Could not save the address. Try again.'],
      );
    } finally {
      setSaving(false);
    }
  }

  const generalErrors = messages.filter(
    (message) => !fields.some(({ name }) => message.startsWith(`${name} `)),
  );

  return (
    <form
      method="post"
      onSubmit={submit}
      className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6"
    >
      <fieldset disabled={saving} className="space-y-4">
        <legend className="text-lg font-semibold">
          {address ? 'Edit address' : 'Add an address'}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(({ name, label, ...props }) => {
            const errors = messages.filter((message) =>
              message.startsWith(`${name} `),
            );
            const errorId = `address-${name}-errors`;
            return (
              <Field key={name} data-invalid={errors.length > 0}>
                <FieldLabel>{label}</FieldLabel>
                <Input
                  name={name}
                  defaultValue={address?.[name] ?? ''}
                  aria-invalid={errors.length > 0 || undefined}
                  aria-describedby={errors.length ? errorId : undefined}
                  {...props}
                />
                <FieldError
                  id={errorId}
                  errors={errors.map((message) => ({ message }))}
                />
              </Field>
            );
          })}
        </div>
        <FieldError errors={generalErrors.map((message) => ({ message }))} />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save address'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={onCancel}
          >
            Cancel
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
