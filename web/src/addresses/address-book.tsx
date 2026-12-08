'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Button } from '@/dashboard/ui/button';
import { FieldError } from '@/dashboard/ui/field';
import { api, ApiError } from '@/lib/api/client';
import { AddressDetails, type SavedAddress } from './address-details';
import { AddressForm } from './address-form';
import { withAddress } from './links';

export function AddressBook({
  addresses,
  checkout,
  addressId,
}: {
  addresses: SavedAddress[];
  checkout?: string;
  addressId?: string;
}) {
  const router = useRouter();
  const [editor, setEditor] = useState<'new' | SavedAddress | null>(null);
  const [mutating, setMutating] = useState(false);
  const [refreshing, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const busy = mutating || refreshing;
  const selected = addresses.find((address) => address.id === addressId);

  function refresh(message: string) {
    setStatus(message);
    startTransition(() => router.refresh());
  }

  async function change(address: SavedAddress, action: 'default' | 'delete') {
    if (busy) return;
    if (
      action === 'delete' &&
      !window.confirm(`Remove the address “${address.label}”?`)
    ) {
      return;
    }
    setMutating(true);
    setError('');
    setStatus('');
    const options = { params: { addressId: address.id } };
    try {
      if (action === 'default') {
        await api.request(
          '/api/v1/users/addresses/{addressId}/default',
          'patch',
          options,
        );
        refresh('Default address updated.');
      } else {
        await api.request(
          '/api/v1/users/addresses/{addressId}',
          'delete',
          options,
        );
        refresh('Address removed.');
      }
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : 'Could not update saved addresses. Try again.',
      );
    } finally {
      setMutating(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Saved addresses</h1>
        <div className="flex flex-wrap items-center gap-3">
          {checkout && (
            <Link
              href={withAddress(checkout, selected?.id)}
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              Return to checkout
            </Link>
          )}
          <Button
            type="button"
            disabled={busy || editor !== null}
            onClick={() => setEditor('new')}
          >
            Add address
          </Button>
        </div>
      </header>
      <p role="status" className="text-sm text-gray-600 empty:hidden">
        {status}
      </p>
      <FieldError>{error}</FieldError>
      {editor && (
        <AddressForm
          address={editor === 'new' ? undefined : editor}
          onCancel={() => setEditor(null)}
          onSaved={() => {
            setEditor(null);
            refresh(editor === 'new' ? 'Address added.' : 'Address updated.');
          }}
        />
      )}
      {addresses.length ? (
        <ul className="grid gap-4 sm:grid-cols-2" aria-busy={busy}>
          {addresses.map((address) => (
            <li
              key={address.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-5"
            >
              <AddressDetails address={address} />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy || editor !== null}
                  onClick={() => setEditor(address)}
                >
                  Edit
                </Button>
                {!address.isDefault && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy || editor !== null}
                    onClick={() => change(address, 'default')}
                  >
                    Set as default
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={busy || editor !== null}
                  onClick={() => change(address, 'delete')}
                >
                  Remove
                </Button>
                {checkout && !busy && editor === null && (
                  <Link
                    href={withAddress(checkout, address.id)}
                    className="text-sm font-medium text-brand-700 hover:underline"
                  >
                    Use at checkout
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600">
          You have no saved addresses yet.
        </p>
      )}
    </div>
  );
}
