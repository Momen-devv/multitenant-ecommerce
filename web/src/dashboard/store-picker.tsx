'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { authHref } from '@/lib/auth/navigation';
import { staffRoleLabel } from './store-invitation-display';
import { storeStatusLabel } from './store-status';
import { Button } from './ui/button';

type Store = components['schemas']['MyStoreResponseDto'];

export function StorePicker({
  stores,
  activeOrganizationId,
  autoOpenSingleStore = false,
}: {
  stores: Store[];
  activeOrganizationId?: string;
  autoOpenSingleStore?: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState('');
  const attemptedAutoOpen = useRef(false);
  const autoOpenId =
    autoOpenSingleStore && stores.length === 1
      ? stores[0].organizationId
      : undefined;

  const openStore = useCallback(
    async (organizationId: string, automatic = false) => {
      setPending(organizationId);
      setError('');
      try {
        await api.request('/api/v1/stores/organization/set-active', 'post', {
          body: { organizationId },
        });
      } catch (error) {
        if (error instanceof ApiError && error.kind === 'unauthenticated') {
          window.location.replace(authHref('/sign-in', '/manage'));
          return;
        }
        setError(
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'Could not open the Store. Please try again.',
        );
        setPending(null);
        return;
      }

      if (automatic) {
        router.refresh();
        setPending(null);
      } else {
        // Discard cached pages and forms from the previous Store.
        window.location.replace('/manage');
      }
    },
    [router],
  );

  useEffect(() => {
    if (!autoOpenId || attemptedAutoOpen.current) return;
    attemptedAutoOpen.current = true;
    void openStore(autoOpenId, true);
  }, [autoOpenId, openStore]);

  return (
    <div aria-busy={pending !== null}>
      <ul className="max-h-[50vh] divide-y divide-gray-200 overflow-y-auto">
        {stores.map(
          ({ organizationId, storeName, membershipRole, status, slug }) => (
            <li
              key={organizationId}
              className="flex items-center justify-between gap-3 px-1 py-3"
            >
              <div className="min-w-0">
                <p className="break-words text-sm font-medium">{storeName}</p>
                <p className="text-xs text-gray-600">
                  {staffRoleLabel(membershipRole)} · {storeStatusLabel(status)}
                </p>
                {stores.some(
                  (store) =>
                    store.organizationId !== organizationId &&
                    store.storeName.toLowerCase() === storeName.toLowerCase(),
                ) && (
                  <p className="break-words text-xs text-gray-600">
                    /stores/{slug}
                  </p>
                )}
              </div>
              {organizationId === activeOrganizationId ? (
                <span className="shrink-0 text-xs font-medium text-gray-600">
                  Selected
                </span>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`Open ${storeName}`}
                  disabled={pending !== null}
                  onClick={() => void openStore(organizationId)}
                >
                  {pending === organizationId ? 'Opening…' : 'Open'}
                </Button>
              )}
            </li>
          ),
        )}
      </ul>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
