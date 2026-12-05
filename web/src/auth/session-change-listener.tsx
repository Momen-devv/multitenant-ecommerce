'use client';

import { useEffect } from 'react';
import { getSessionChangeChannel } from '@/lib/api/client';

export function SessionChangeListener() {
  useEffect(() => {
    const channel = getSessionChangeChannel();
    function onSessionChange(event: MessageEvent) {
      if (event.data === 'changed') window.location.reload();
    }
    function refreshRestoredPage(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    channel?.addEventListener('message', onSessionChange);
    window.addEventListener('pageshow', refreshRestoredPage);
    return () => {
      channel?.removeEventListener('message', onSessionChange);
      window.removeEventListener('pageshow', refreshRestoredPage);
    };
  }, []);

  return null;
}
