import type { ComponentProps } from 'react';
import Link from 'next/link';
import { storeStatusLabel } from '@/dashboard/store-status';
import { roleLabel, userDate } from '@/platform-users/display';
import { actionLabels, type AuditEvent } from './display';

const outcomeLabels = {
  pending: 'Pending confirmation',
  unconfirmed: 'Outcome unconfirmed',
} as const;

function AccountReference({
  id,
  name,
}: {
  id: string | null;
  name: string | null;
}) {
  if (!id) return 'Unavailable';
  return (
    <Link
      href={`/admin/users/${id}`}
      prefetch={false}
      className="break-all text-brand-600 hover:underline"
      title={id}
    >
      {name || id}
    </Link>
  );
}

export function AuditEvents({
  items,
  storeHistory = false,
}: {
  items: AuditEvent[];
  storeHistory?: boolean;
}) {
  if (!items.length) {
    return (
      <p className="py-6 text-sm text-gray-600">
        {storeHistory
          ? 'No status changes recorded on this page.'
          : 'No audit events match these filters.'}
      </p>
    );
  }

  return (
    <ol className="mt-2 divide-y divide-gray-200">
      {items.map((event) => (
        <li
          key={event.id}
          className="grid gap-3 py-4 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-gray-900">
                {actionLabels[event.action]}
              </h3>
              {event.outcome !== 'completed' && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                  {outcomeLabels[event.outcome]}
                </span>
              )}
            </div>
            <time
              dateTime={event.createdAt}
              className="mt-1 block text-gray-600"
            >
              {userDate(event.createdAt)}
            </time>
          </div>
          <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-1">
            <dt className="text-gray-600">Actor</dt>
            <dd>
              <AccountReference id={event.actorId} name={event.actorName} />{' '}
              <span className="text-gray-600">
                (
                {event.actorAuthority === 'store_owner'
                  ? 'Store owner'
                  : 'Platform admin'}
                )
              </span>
            </dd>
            {!storeHistory && (
              <>
                <dt className="text-gray-600">
                  {event.targetType === 'store' ? 'Store' : 'Account'}
                </dt>
                <dd>
                  {event.targetType === 'store' && event.targetId ? (
                    <Link
                      href={`/admin/stores/${event.targetId}#status-history`}
                      prefetch={false}
                      title={event.targetId}
                      className="break-all text-brand-600 hover:underline"
                    >
                      {event.targetName || event.targetId}
                    </Link>
                  ) : (
                    <AccountReference
                      id={event.targetId}
                      name={event.targetName}
                    />
                  )}
                </dd>
              </>
            )}
            {event.previousStatus && event.newStatus && (
              <>
                <dt className="text-gray-600">Status</dt>
                <dd>
                  {storeStatusLabel(event.previousStatus)} →{' '}
                  {storeStatusLabel(event.newStatus)}
                </dd>
              </>
            )}
            {event.newRole && (
              <>
                <dt className="text-gray-600">Role</dt>
                <dd className="break-words">
                  {event.previousRole && `${roleLabel(event.previousRole)} → `}
                  {roleLabel(event.newRole)}
                </dd>
              </>
            )}
            <dt className="text-gray-600">Reason</dt>
            <dd className="whitespace-pre-wrap break-words">{event.reason}</dd>
          </dl>
        </li>
      ))}
    </ol>
  );
}

type LinkHref = ComponentProps<typeof Link>['href'];

export function AuditPagination({
  latest,
  older,
}: {
  latest?: LinkHref;
  older?: LinkHref;
}) {
  if (!latest && !older) return null;
  return (
    <nav
      aria-label="Audit pages"
      className="mt-4 flex flex-wrap gap-4 border-t border-gray-200 pt-4 text-sm font-medium text-brand-600"
    >
      {latest && (
        <Link href={latest} prefetch={false} className="hover:underline">
          Latest events
        </Link>
      )}
      {older && (
        <Link href={older} prefetch={false} className="hover:underline">
          Older events
        </Link>
      )}
    </nav>
  );
}
