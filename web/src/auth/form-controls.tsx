'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState, type ComponentProps } from 'react';
import { Button } from '@/dashboard/ui/button';
import { Field, FieldLabel } from '@/dashboard/ui/field';
import { Input } from '@/dashboard/ui/input';

export const authLinkClass = 'font-medium text-brand-700 hover:underline';

export function AuthHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-semibold text-gray-800 sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-sm text-gray-600">{description}</p>
      )}
    </div>
  );
}

export function AuthField({
  label,
  ...props
}: ComponentProps<'input'> & { label: string }) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <Input required {...props} />
    </Field>
  );
}

export function PasswordField({
  name = 'password',
  label = 'Password',
  isNew = false,
}: {
  name?: string;
  label?: string;
  isNew?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <div className="relative">
        <Input
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          minLength={isNew ? 8 : undefined}
          maxLength={isNew ? 128 : undefined}
          required
          className="pe-12"
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="absolute end-1 top-1 text-gray-500"
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </Button>
      </div>
    </Field>
  );
}

export function AuthError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
      {message}
    </p>
  );
}
