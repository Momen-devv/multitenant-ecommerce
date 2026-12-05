'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ConfirmationDialog } from '@/dashboard/confirmation-dialog';
import { SettingsCard } from '@/dashboard/settings-card';
import { Button, buttonVariants } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import type { Notification, NotificationPage } from '@/lib/api/contracts';
import { useNotificationFeed } from './feed';

const pathname = '/account/notifications';
const listPath = '/api/v1/notifications';
const detailPath = '/api/v1/notifications/{id}';
const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

type View = 'inbox' | 'unread' | 'archive';
type Action = 'read' | 'archive' | 'restore' | 'delete' | 'read-all';

const views: { value: View; label: string }[] = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'unread', label: 'Unread' },
  { value: 'archive', label: 'Archived' },
];

function inboxHref(view: View, id?: string) {
  return {
    pathname,
    query: { ...(view !== 'inbox' && { view }), ...(id && { id }) },
  };
}

export function NotificationInbox({ view, id }: { view: View; id?: string }) {
  const router = useRouter();
  const { session, count, error, refresh, authorize } = useNotificationFeed();
  const [action, setAction] = useState<Action | null>(null);
  const [actionError, setActionError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function mutate(next: Action) {
    setAction(next);
    setActionError('');
    try {
      const signal = await authorize();
      if (next === 'read-all') {
        await api.request('/api/v1/notifications/read-all', 'post', {
          body: {},
          signal,
        });
      } else if (id) {
        const params = { id };
        if (next === 'read') {
          await api.request('/api/v1/notifications/{id}/read', 'patch', {
            params,
            signal,
          });
        } else if (next === 'delete') {
          await api.request(detailPath, 'delete', { params, signal });
          setConfirmDelete(false);
          router.replace(
            view === 'inbox' ? pathname : `${pathname}?view=${view}`,
            { scroll: false },
          );
        } else {
          await api.request('/api/v1/notifications/{id}/archive', 'patch', {
            params,
            body: { archived: next === 'archive' },
            signal,
          });
        }
      }
      refresh();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Could not update notifications.',
      );
    } finally {
      setAction(null);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <Link
          href={`${pathname}/preferences`}
          className={buttonVariants({ variant: 'outline' })}
        >
          Email preferences
        </Link>
      </div>
      {session !== 'verified' ? (
        <p role="status" className="mt-6 text-sm text-gray-600">
          {error ||
            (session === 'changed'
              ? 'Your session changed.'
              : 'Loading notifications…')}
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {id && (
            <NotificationDetail
              key={id}
              id={id}
              view={view}
              action={action}
              mutate={mutate}
              onDelete={() => {
                setActionError('');
                setConfirmDelete(true);
              }}
            />
          )}
          <SettingsCard labelledBy="notification-list">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="notification-list" className="text-lg font-semibold">
                  Inbox
                </h2>
                {count !== null && (
                  <p className="text-sm text-gray-600">{count} unread</p>
                )}
              </div>
              <Button
                variant="outline"
                disabled={!count || action !== null}
                onClick={() => void mutate('read-all')}
              >
                {action === 'read-all'
                  ? 'Marking as read…'
                  : 'Mark all as read'}
              </Button>
            </div>
            <nav
              aria-label="Filter notifications"
              className="my-4 flex flex-wrap gap-1 border-b border-gray-200"
            >
              {views.map(({ value, label }) => (
                <Link
                  key={value}
                  href={inboxHref(value)}
                  aria-current={view === value ? 'page' : undefined}
                  className="rounded-t-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <NotificationList key={view} view={view} selectedId={id} />
          </SettingsCard>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}{' '}
              <Button variant="link" onClick={refresh}>
                Retry
              </Button>
            </p>
          )}
          {actionError && !confirmDelete && (
            <p role="alert" className="text-sm text-red-700">
              {actionError}
            </p>
          )}
          {confirmDelete && (
            <ConfirmationDialog
              title="Delete notification?"
              description="This permanently removes the notification from your inbox."
              label="Delete notification"
              busy={action === 'delete'}
              error={actionError}
              onClose={() => {
                setConfirmDelete(false);
                setActionError('');
              }}
              onSubmit={(event) => {
                event.preventDefault();
                void mutate('delete');
              }}
            />
          )}
        </div>
      )}
    </>
  );
}

function NotificationList({
  view,
  selectedId,
}: {
  view: View;
  selectedId?: string;
}) {
  const { page: inbox, revision, refresh } = useNotificationFeed();
  const [cursors, setCursors] = useState<string[]>([]);
  const cursor = cursors.at(-1);
  const sharedPage = view === 'inbox' && !cursor;
  const [result, setResult] = useState<{
    cursor?: string;
    data?: NotificationPage;
    error?: string;
  }>();

  useEffect(() => {
    if (sharedPage) return;
    const controller = new AbortController();
    const { signal } = controller;
    void api
      .request(listPath, 'get', {
        query: {
          archived: view === 'archive' ? 'true' : undefined,
          unread: view === 'unread' ? 'true' : undefined,
          cursor,
        },
        signal,
      })
      .then(({ body }) => {
        if (!signal.aborted && body.data)
          setResult({ cursor, data: body.data });
      })
      .catch((error: unknown) => {
        if (!signal.aborted)
          setResult({
            cursor,
            error:
              error instanceof Error
                ? error.message
                : 'Could not load notifications.',
          });
      });
    return () => controller.abort();
  }, [view, cursor, sharedPage, revision]);

  const current = result?.cursor === cursor ? result : undefined;
  const page = sharedPage ? inbox : current?.data;
  const nextCursor = page?.nextCursor;

  return (
    <>
      {!sharedPage && current?.error ? (
        <p role="alert" className="text-sm text-red-700">
          {current.error}{' '}
          <Button variant="link" onClick={refresh}>
            Retry
          </Button>
        </p>
      ) : page?.items.length ? (
        <ul className="divide-y divide-gray-100">
          {page.items.map((item) => (
            <li key={item.id}>
              <Link
                href={inboxHref(view, item.id)}
                aria-current={selectedId === item.id ? 'true' : undefined}
                className="block rounded-lg p-3 hover:bg-gray-50 aria-[current=true]:bg-gray-50"
              >
                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="break-words font-medium text-gray-900">
                    {item.display.title}
                  </span>
                  {!item.readAt && (
                    <span className="text-xs font-semibold text-brand-600">
                      Unread
                    </span>
                  )}
                  <NotificationTime item={item} />
                </span>
                <span className="mt-1 line-clamp-2 break-words text-sm text-gray-600">
                  {item.display.body}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="py-4 text-sm text-gray-600">
          {!page
            ? 'Loading notifications…'
            : view === 'archive'
              ? 'No archived notifications.'
              : view === 'unread'
                ? 'No unread notifications.'
                : 'Your inbox is empty.'}
        </p>
      )}
      {(cursor || nextCursor) && (
        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            disabled={!cursor}
            onClick={() => setCursors(cursors.slice(0, -1))}
          >
            Previous page
          </Button>
          <Button
            variant="outline"
            disabled={!nextCursor}
            onClick={() => {
              if (nextCursor) setCursors([...cursors, nextCursor]);
            }}
          >
            Next page
          </Button>
        </div>
      )}
    </>
  );
}

function NotificationDetail({
  id,
  view,
  action,
  mutate,
  onDelete,
}: {
  id: string;
  view: View;
  action: Action | null;
  mutate: (action: Action) => Promise<void>;
  onDelete: () => void;
}) {
  const { revision, refresh } = useNotificationFeed();
  const [detail, setDetail] = useState<Notification | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void api
      .request(detailPath, 'get', { params: { id }, signal })
      .then(({ body }) => {
        if (signal.aborted) return;
        setDetail(body.data);
        setError('');
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        setDetail(null);
        setError(
          error instanceof Error
            ? error.message
            : 'Could not load this notification.',
        );
      });
    return () => controller.abort();
  }, [id, revision]);

  return (
    <SettingsCard labelledBy="notification-detail">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="notification-detail"
          className="break-words text-lg font-semibold"
        >
          {detail?.display.title ?? 'Notification details'}
        </h2>
        <Link
          href={inboxHref(view)}
          scroll={false}
          className="text-sm text-brand-600 hover:underline"
        >
          Close details
        </Link>
      </div>
      {detail ? (
        <>
          <NotificationTime item={detail} />
          <p className="mt-3 whitespace-pre-line break-words text-sm text-gray-700">
            {detail.display.body}
          </p>
          {detail.invitationStatus && (
            <p className="mt-2 text-sm text-gray-600">
              Invitation status{' '}
              <span className="capitalize">{detail.invitationStatus}</span>
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-brand-600">
            {detail.invitationStatus === 'pending' && (
              <Link
                href={{
                  pathname: '/account/invitations',
                  query: { invitationId: detail.resource.id },
                }}
                className="hover:underline"
              >
                View invitation
              </Link>
            )}
            {detail.storeId && (
              <Link
                href={{
                  pathname: `${pathname}/preferences`,
                  query: { storeId: detail.storeId },
                }}
                className="hover:underline"
              >
                Email preferences for this store
              </Link>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {!detail.readAt && (
              <Button
                variant="outline"
                disabled={action !== null}
                onClick={() => void mutate('read')}
              >
                Mark as read
              </Button>
            )}
            <Button
              variant="outline"
              disabled={action !== null}
              onClick={() =>
                void mutate(detail.archivedAt ? 'restore' : 'archive')
              }
            >
              {detail.archivedAt ? 'Restore to inbox' : 'Archive'}
            </Button>
            <Button
              variant="outline"
              disabled={action !== null}
              onClick={onDelete}
              className="text-red-700"
            >
              Delete
            </Button>
          </div>
        </>
      ) : (
        <p role="status" className="mt-3 text-sm text-gray-600">
          {error || 'Loading notification…'}{' '}
          {error && (
            <Button variant="link" onClick={refresh}>
              Retry
            </Button>
          )}
        </p>
      )}
    </SettingsCard>
  );
}

function NotificationTime({ item }: { item: Notification }) {
  return (
    <time dateTime={item.occurredAt} className="text-xs text-gray-500">
      {dateFormat.format(new Date(item.occurredAt))}
    </time>
  );
}
