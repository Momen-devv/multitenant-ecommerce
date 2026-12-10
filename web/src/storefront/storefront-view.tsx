'use client';

import { useEffect, useRef } from 'react';
import { useFavorites } from '@/favorites/favorites-provider';
import { api } from '@/lib/api/client';

export function StorefrontView({
  storeSlug,
  productId,
}: {
  storeSlug: string;
  productId?: string;
}) {
  const { signedIn } = useFavorites();
  const lastRecorded = useRef<string | undefined>(undefined);

  useEffect(() => {
    const key = `${storeSlug}:${productId ?? ''}`;
    if (!signedIn || lastRecorded.current === key) return;

    function record() {
      if (document.visibilityState !== 'visible') return;
      document.removeEventListener('visibilitychange', record);
      lastRecorded.current = key;
      void api
        .request('/api/v1/stores/{storeSlug}/views', 'post', {
          params: { storeSlug },
          body: { productId },
          signal: AbortSignal.timeout(8000),
        })
        .catch(() => undefined);
    }

    document.addEventListener('visibilitychange', record);
    record();
    return () => document.removeEventListener('visibilitychange', record);
  }, [signedIn, storeSlug, productId]);

  return null;
}
