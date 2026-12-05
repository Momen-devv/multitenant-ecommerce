'use client';

import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';
import type { StoreProfile } from '@/lib/api/contracts';

export function StoreProfileFields({ store }: { store?: StoreProfile }) {
  return (
    <>
      <Field>
        <FieldLabel>Store name</FieldLabel>
        <Input
          name="name"
          required
          minLength={3}
          maxLength={50}
          defaultValue={store?.name}
        />
      </Field>
      {!store && (
        <Field controlId="store-slug">
          <FieldLabel>Store slug (optional)</FieldLabel>
          <Input
            name="slug"
            minLength={3}
            maxLength={50}
            pattern={'[a-z0-9\\-]+'}
            placeholder="my-store"
            aria-describedby="store-slug-help"
          />
          <p id="store-slug-help" className="text-sm text-gray-600">
            Use lowercase letters, numbers, and hyphens. Leave blank to use the
            Store name.
          </p>
        </Field>
      )}
      <Field controlId="store-description">
        <FieldLabel>Description (optional)</FieldLabel>
        <textarea
          id="store-description"
          name="description"
          rows={4}
          maxLength={500}
          defaultValue={store?.description ?? ''}
          className="rounded-[10px] border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs outline-hidden focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20"
        />
      </Field>
    </>
  );
}
