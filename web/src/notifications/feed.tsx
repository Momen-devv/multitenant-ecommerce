'use client';

import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { NotificationPage } from '@/lib/api/contracts';

const inboxPath = '/api/v1/notifications';
const countPath = '/api/v1/notifications/unread-count';
const streamPath = '/api/v1/notifications/stream';
const refreshInterval = 60_000;

async function listen(body: ReadableStream<Uint8Array>, onChange: () => void) {
  let pending = '';
  const reader = body.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return;
      pending += decoder.decode(value, { stream: true });
      const frames = pending.split(/\r?\n\r?\n/);
      pending = frames.pop() ?? '';
      if (frames.some((frame) => /^event: ?inbox\.changed\r?$/m.test(frame))) {
        onChange();
      }
    }
  } finally {
    reader.releaseLock();
  }
}

type Feed = {
  session: 'checking' | 'verified' | 'changed';
  page: NotificationPage | null;
  count: number | null;
  revision: number;
  error: string;
};

const emptyFeed: Feed = {
  session: 'checking',
  page: null,
  count: null,
  revision: 0,
  error: '',
};

const FeedContext = createContext<
  | (Feed & {
      refresh: () => void;
      authorize: () => Promise<AbortSignal>;
    })
  | null
>(null);

export function useNotificationFeed() {
  const feed = useContext(FeedContext);
  if (!feed) throw new Error('Notification feed requires a dashboard session.');
  return feed;
}

export function NotificationFeed({
  userId,
  sessionId,
  children,
}: {
  userId: string;
  sessionId: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const lifecycle = useRef<AbortController | null>(null);
  const [feed, setFeed] = useState(emptyFeed);
  const [request, setRequest] = useState(0);
  const refresh = useCallback(() => setRequest((value) => value + 1), []);

  const invalidate = useCallback(
    (controller: AbortController) => {
      if (controller.signal.aborted) return;
      controller.abort();
      setFeed({ ...emptyFeed, session: 'changed' });
      router.refresh();
    },
    [router],
  );

  const checkSession = useCallback(
    async (controller: AbortController, signal = controller.signal) => {
      const { body } = await api.request('/api/v1/auth/get-session', 'get', {
        query: { disableCookieCache: true },
        signal,
      });
      signal.throwIfAborted();
      if (body?.user.id !== userId || body.session.id !== sessionId) {
        invalidate(controller);
        throw new Error('Your session changed.');
      }
      return signal;
    },
    [userId, sessionId, invalidate],
  );

  const authorize = useCallback(async () => {
    const controller = lifecycle.current;
    if (!controller) throw new Error('Your session is unavailable.');
    return checkSession(controller);
  }, [checkSession]);

  useEffect(() => {
    const controller = new AbortController();
    lifecycle.current = controller;
    const { signal } = controller;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let delay = 5_000;

    async function connect() {
      if (signal.aborted) return;
      try {
        const { body } = await api.stream(streamPath, { signal });
        delay = 5_000;
        // The server has no replay. Reconcile even if no change event arrives.
        refresh();
        await listen(body, refresh);
      } catch {
        // Inbox reads continue while the stream reconnects.
      }
      if (signal.aborted) return;
      refresh();
      retry = setTimeout(() => void connect(), delay);
      delay = Math.min(delay * 2, refreshInterval);
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    const interval = setInterval(refresh, refreshInterval);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    void connect();
    return () => {
      controller.abort();
      lifecycle.current = null;
      clearTimeout(retry);
      clearInterval(interval);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [checkSession, refresh]);

  useEffect(() => {
    const controller = lifecycle.current;
    if (!controller || controller.signal.aborted) return;
    const current = new AbortController();
    const signal = AbortSignal.any([controller.signal, current.signal]);
    let verified = false;

    const load = async () => {
      try {
        await checkSession(controller, signal);
        verified = true;
        const [list, unread] = await Promise.all([
          api.request(inboxPath, 'get', { signal }),
          api.request(countPath, 'get', { signal }),
        ]);
        signal.throwIfAborted();
        setFeed((previous) => ({
          session: 'verified',
          page: list.body.data,
          count: unread.body.data?.count ?? null,
          revision: previous.revision + 1,
          error: '',
        }));
      } catch (error) {
        if (signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          invalidate(controller);
          return;
        }
        setFeed((previous) => ({
          ...previous,
          session: verified ? 'verified' : 'checking',
          error:
            error instanceof Error
              ? error.message
              : 'Could not load notifications.',
        }));
      }
    };

    void load();
    return () => current.abort();
  }, [request, checkSession, invalidate]);

  return (
    <FeedContext.Provider value={{ ...feed, refresh, authorize }}>
      {children}
    </FeedContext.Provider>
  );
}
