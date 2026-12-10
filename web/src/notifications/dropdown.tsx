'use client';

import { Menu } from '@base-ui/react/menu';
import { Bell } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button, buttonVariants } from '@/dashboard/ui/button';
import { api } from '@/lib/api/client';
import { useNotificationFeed } from './feed';

// Adapted from TailAdmin Free's header notification dropdown (MIT).
export function NotificationDropdown() {
  const { count, page, error, session, refresh, authorize } =
    useNotificationFeed();
  const [readError, setReadError] = useState(false);
  const ready = session === 'verified';
  const unread = ready ? count : null;
  const preview = ready ? (page?.items.slice(0, 6) ?? []) : [];

  async function markPreviewRead() {
    const unreadItems = preview.filter((item) => !item.readAt);
    if (!unreadItems.length) return;

    setReadError(false);
    try {
      const signal = await authorize();
      const results = await Promise.allSettled(
        unreadItems.map(({ id }) =>
          api.request('/api/v1/notifications/{id}/read', 'patch', {
            params: { id },
            signal,
          }),
        ),
      );
      if (signal.aborted) return;
      setReadError(results.some((result) => result.status === 'rejected'));
      refresh();
    } catch {
      setReadError(true);
    }
  }

  return (
    <Menu.Root
      onOpenChange={(open) => {
        if (open) refresh();
        else void markPreviewRead();
      }}
    >
      <Menu.Trigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="relative text-gray-500"
          />
        }
        aria-label={
          unread === null ? 'Notifications' : `Notifications, ${unread} unread`
        }
      >
        <Bell aria-hidden="true" />
        {unread !== null && unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -end-1.5 -top-1.5 min-w-5 rounded-full bg-orange-500 px-1 text-xs font-semibold text-white"
          >
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={12} className="isolate z-60">
          <Menu.Popup className="flex max-h-(--available-height) w-[min(22.5rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 font-outfit shadow-theme-lg outline-none">
            <div className="flex items-center justify-between gap-2 px-2 pb-3">
              <h2 className="text-lg font-semibold text-gray-800">
                Notifications
              </h2>
              {unread !== null && (
                <span className="text-xs text-gray-600">{unread} unread</span>
              )}
            </div>
            <Menu.Separator className="h-px shrink-0 bg-gray-200" />
            {ready && readError && (
              <p role="status" className="px-3 py-2 text-sm text-red-700">
                Could not mark some notifications as read.
              </p>
            )}
            <div className="divide-y divide-gray-100 overflow-y-auto">
              {(error || !ready || !page?.items.length) && (
                <p role="status" className="px-3 py-5 text-sm text-gray-600">
                  {error ||
                    (session === 'changed'
                      ? 'Your session changed.'
                      : ready
                        ? 'Your inbox is empty.'
                        : 'Loading notifications…')}
                </p>
              )}
              {preview.map((item) => (
                <Menu.LinkItem
                  key={item.id}
                  closeOnClick
                  render={
                    <Link
                      href={{
                        pathname: '/account/notifications',
                        query: { id: item.id },
                      }}
                    />
                  }
                  className="flex items-start gap-3 rounded-lg p-3 text-start text-sm outline-none data-highlighted:bg-gray-100"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600"
                  >
                    <Bell className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-medium text-gray-800">
                      {item.display.title}
                    </span>
                    <span className="line-clamp-2 break-words text-gray-600">
                      {item.display.body}
                    </span>
                    {!item.readAt && (
                      <span className="mt-1 block text-xs font-semibold text-brand-600">
                        Unread
                      </span>
                    )}
                  </span>
                </Menu.LinkItem>
              ))}
            </div>
            <Menu.LinkItem
              closeOnClick
              render={<Link href="/account/notifications" />}
              className={buttonVariants({
                variant: 'outline',
                className: 'mt-3 w-full data-highlighted:bg-gray-100',
              })}
            >
              View all notifications
            </Menu.LinkItem>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
