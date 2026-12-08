'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/dashboard/ui/button';

export function ConfirmationDialog({
  title,
  description,
  label,
  busy,
  error,
  onClose,
  onSubmit,
  children,
}: {
  title: string;
  description: string;
  label: string;
  busy: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}) {
  return (
    <AlertDialog.Root
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-100 bg-black/50" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-101 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-theme-lg">
          <AlertDialog.Title className="text-lg font-semibold">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 break-words text-sm text-gray-600">
            {description}
          </AlertDialog.Description>
          <form className="mt-4" onSubmit={onSubmit}>
            <fieldset disabled={busy} className="space-y-3">
              {children}
              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2">
                <AlertDialog.Close
                  render={<Button type="button" variant="outline" />}
                >
                  Cancel
                </AlertDialog.Close>
                <Button type="submit">{busy ? 'Saving…' : label}</Button>
              </div>
            </fieldset>
          </form>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
