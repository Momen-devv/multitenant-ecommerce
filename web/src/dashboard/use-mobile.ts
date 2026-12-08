'use client';

import { useSyncExternalStore } from 'react';

const MOBILE_QUERY = '(width < 80rem)'; // Matches the sidebar's Tailwind xl breakpoint.

function subscribe(onChange: () => void) {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}
