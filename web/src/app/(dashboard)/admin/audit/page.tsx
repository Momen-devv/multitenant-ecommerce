import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { SettingsCard } from '@/dashboard/settings-card';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { AuditEvents, AuditPagination } from '@/platform-audit/audit-events';
import {
  actionLabels,
  auditCursor,
  auditDate,
  type AuditEvent,
} from '@/platform-audit/display';

export const metadata: Metadata = { title: 'Audit log' };

const auditPath = '/admin/audit';
const controlClass =
  'block min-h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900';

export default async function AuditLogPage({
  searchParams,
}: PageProps<'/admin/audit'>) {
  const access = await requireDashboardAccess(auditPath, searchParams);
  if (!access.isSuperAdmin) notFound();

  const query = await searchParams;
  const action =
    typeof query.action === 'string' &&
    Object.hasOwn(actionLabels, query.action)
      ? (query.action as AuditEvent['action'])
      : undefined;
  const from = auditDate(query.from);
  const to = auditDate(query.to);
  const before = auditCursor(query.before);
  const invalidRange = from && to && from > to;
  const filters = { action, from, to };

  const api = await getServerApi();
  const result = invalidRange
    ? undefined
    : await api
        .request('/api/v1/platform/audit', 'get', {
          query: { ...filters, before },
        })
        .then(({ body }) => body.data)
        .catch((error: unknown) => {
          if (error instanceof ApiError && [401, 403].includes(error.status))
            notFound();
          throw error;
        });

  return (
    <DashboardShell access={access}>
      <div className="space-y-5">
        <h1 className="text-2xl font-semibold">Audit log</h1>
        <SettingsCard labelledBy="audit-events">
          <h2 id="audit-events" className="text-lg font-semibold">
            Audit events
          </h2>
          <form
            action={auditPath}
            method="get"
            className="mt-4 flex flex-wrap items-end gap-3 border-b border-gray-200 pb-4"
          >
            <label className="grid min-w-48 gap-1 text-sm font-medium">
              Action
              <select
                name="action"
                defaultValue={action ?? ''}
                className={controlClass}
              >
                <option value="">All actions</option>
                {Object.entries(actionLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              From (UTC)
              <input
                type="date"
                name="from"
                defaultValue={from}
                className={controlClass}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              To (UTC)
              <input
                type="date"
                name="to"
                defaultValue={to}
                className={controlClass}
              />
            </label>
            <button
              type="submit"
              className="min-h-10 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Apply filters
            </button>
            {(action || from || to) && (
              <Link
                href={auditPath}
                prefetch={false}
                className="py-2.5 text-sm font-medium text-brand-600 hover:underline"
              >
                Clear filters
              </Link>
            )}
          </form>
          {result ? (
            <>
              <AuditEvents items={result.items} />
              <AuditPagination
                latest={
                  before ? { pathname: auditPath, query: filters } : undefined
                }
                older={
                  result.nextCursor
                    ? {
                        pathname: auditPath,
                        query: { ...filters, before: result.nextCursor },
                      }
                    : undefined
                }
              />
            </>
          ) : (
            <p className="mt-4 text-sm text-red-700" role="alert">
              The start date must be on or before the end date.
            </p>
          )}
        </SettingsCard>
      </div>
    </DashboardShell>
  );
}
