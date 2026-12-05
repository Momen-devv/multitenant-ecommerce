'use client';

import type { FormEvent } from 'react';
import type { ManagedCategory } from '@/lib/api/contracts';
import { Button } from './ui/button';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from './ui/sheet';

export type CategoryFields = {
  name: string;
  slug: string;
  description: string | null;
};

export function CategoryEditor({
  category,
  busy,
  error,
  onClose,
  onSave,
}: {
  category: ManagedCategory | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onSave: (fields: CategoryFields) => void;
}) {
  const slugLocked = category?.status === 'published';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    onSave({
      name: String(fields.get('name') ?? '').trim(),
      slug: String(fields.get('slug') ?? '').trim(),
      description: String(fields.get('description') ?? '').trim() || null,
    });
  }

  return (
    <Sheet open onOpenChange={(open) => !open && !busy && onClose()}>
      <SheetContent showCloseButton={false} className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{category ? 'Edit Category' : 'New Category'}</SheetTitle>
          <SheetDescription>
            {category
              ? 'Update the Category details.'
              : 'Save a draft to publish it later.'}
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={submit}>
          <fieldset disabled={busy} className="space-y-5">
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input
                name="name"
                defaultValue={category?.name}
                required
                maxLength={200}
              />
            </Field>
            <Field>
              <FieldLabel>Slug{category ? '' : ' (optional)'}</FieldLabel>
              <Input
                name="slug"
                defaultValue={category?.slug}
                readOnly={slugLocked}
                required={!!category}
                maxLength={200}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                aria-describedby="category-slug-hint"
              />
              <p id="category-slug-hint" className="text-sm text-gray-600">
                {slugLocked
                  ? 'The slug is locked while this Category is published.'
                  : category
                    ? 'Use lowercase letters, numbers, and hyphens.'
                    : 'Leave blank to generate a slug from the name.'}
              </p>
            </Field>
            <Field controlId="category-description">
              <FieldLabel>Description (optional)</FieldLabel>
              <textarea
                id="category-description"
                name="description"
                defaultValue={category?.description ?? ''}
                maxLength={50000}
                rows={5}
                className="rounded-[10px] border border-gray-300 px-4 py-2.5 shadow-theme-xs outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20"
              />
            </Field>
            {error && (
              <p role="alert" className="text-red-600">
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                {busy ? 'Saving…' : category ? 'Save changes' : 'Create draft'}
              </Button>
            </div>
          </fieldset>
        </form>
      </SheetContent>
    </Sheet>
  );
}
