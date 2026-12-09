import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { analysisEnabled } from '@/analysis/flags';
import { StoreSubscription } from '@/analysis/store-subscription';
import { SettingsCard } from '@/dashboard/settings-card';
import { DashboardShell } from '@/dashboard/shell';
import { storeStatusLabel } from '@/dashboard/store-status';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { getServerApi } from '@/lib/api/server';
import { ApiError } from '@/lib/api/client';
import { AuditEvents, AuditPagination } from '@/platform-audit/audit-events';
import { auditCursor } from '@/platform-audit/display';
import { CopyStoreSlug } from '@/platform-stores/copy-store-slug';
import { storesPath, storeFilters } from '@/platform-stores/display';
import { StoreLifecycleControls } from '@/platform-stores/lifecycle-controls';
import {
  readPlatformStores,
  requirePlatformStoresAccess,
} from '@/platform-stores/server';
import { tableCell, userDate } from '@/platform-users/display';

export const metadata: Metadata = { title: 'Platform store' };

export default async function PlatformStorePage({
  params,
  searchParams,
}: PageProps<'/admin/stores/[storeId]'>) {
  const { storeId } = await params;
  const access = await requirePlatformStoresAccess(
    `${storesPath}/${storeId}`,
    searchParams,
  );
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(storeId)) notFound();

  const api = await getServerApi();
  const options = { params: { storeId } };
  const query = await searchParams;
  const subscriptionId =
    typeof query.subscriptionId === 'string' ? query.subscriptionId : undefined;
  const historyBefore = auditCursor(query.historyBefore);
  const [store, members, summary, subscription, history] =
    await readPlatformStores(async () => {
      const responses = await Promise.all([
        api.request('/api/v1/platform/stores/{storeId}', 'get', options),
        api.request(
          '/api/v1/platform/stores/{storeId}/members',
          'get',
          options,
        ),
        api.request(
          '/api/v1/platform/stores/{storeId}/membership-summary',
          'get',
          options,
        ),
        analysisEnabled('admin')
          ? api
              .request(
                '/api/v1/platform/analysis/store-subscription/{storeId}',
                'get',
                {
                  ...options,
                  query: { subscriptionId },
                },
              )
              .then(({ body }) => ({
                subscription: body.data?.subscription ?? null,
                unavailable: !body.data,
              }))
              .catch((error: unknown) => ({
                subscription: null,
                unavailable: !(
                  error instanceof ApiError && [400, 404].includes(error.status)
                ),
              }))
          : undefined,
        api
          .request('/api/v1/platform/audit', 'get', {
            query: { storeId, before: historyBefore },
          })
          .then(({ body }) => body.data)
          .catch(() => undefined),
      ]);
      return [
        responses[0].body.data,
        responses[1].body.data,
        responses[2].body.data,
        responses[3],
        responses[4],
      ] as const;
    });
  const filters = storeFilters(query);
  const historyHref = (cursor?: string) => ({
    pathname: `${storesPath}/${storeId}`,
    query: { ...query, historyBefore: cursor },
    hash: 'status-history',
  });

  return (
    <DashboardShell access={access}>
      <div className="space-y-5">
        <Link
          href={{ pathname: storesPath, query: filters }}
          prefetch={false}
          className="inline-block text-sm font-medium text-brand-600 hover:underline"
        >
          Back to stores
        </Link>
        <SettingsCard labelledBy="store-name">
          <h1 id="store-name" className="break-words text-2xl font-semibold">
            {store.name}
          </h1>
          {store.description && (
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-600">
              {store.description}
            </p>
          )}
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-gray-600">Status</dt>
              <dd>{storeStatusLabel(store.status)}</dd>
            </div>
            <div>
              <dt className="text-gray-600">Owner</dt>
              <dd>
                {store.owner.name}
                <br />
                {store.owner.email}
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Store ID</dt>
              <dd className="break-all">{store.id}</dd>
            </div>
            <div>
              <dt className="text-gray-600">Slug</dt>
              <dd className="flex flex-wrap items-center gap-x-2">
                <Link
                  href={`/stores/${store.slug}`}
                  prefetch={false}
                  className="break-all text-brand-600 hover:underline"
                >
                  {store.slug}
                </Link>
                <CopyStoreSlug key={store.slug} slug={store.slug} />
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Created</dt>
              <dd>
                <time dateTime={store.createdAt}>
                  {userDate(store.createdAt)}
                </time>
              </dd>
            </div>
            <div>
              <dt className="text-gray-600">Updated</dt>
              <dd>
                <time dateTime={store.updatedAt}>
                  {userDate(store.updatedAt)}
                </time>
              </dd>
            </div>
          </dl>
          <StoreLifecycleControls
            key={store.id}
            store={{ id: store.id, name: store.name, status: store.status }}
          />
        </SettingsCard>
        {subscription && <StoreSubscription {...subscription} />}
        <SettingsCard labelledBy="status-history">
          <h2 id="status-history" className="scroll-mt-4 text-lg font-semibold">
            Status history
          </h2>
          {history ? (
            <>
              <AuditEvents items={history.items} storeHistory />
              <AuditPagination
                latest={historyBefore ? historyHref() : undefined}
                older={
                  history.nextCursor
                    ? historyHref(history.nextCursor)
                    : undefined
                }
              />
            </>
          ) : (
            <p className="mt-3 text-sm text-gray-600">
              Status history is temporarily unavailable.
            </p>
          )}
        </SettingsCard>
        <SettingsCard labelledBy="membership">
          <h2 id="membership" className="text-lg font-semibold">
            Membership
          </h2>
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div>
              <dt className="text-gray-600">Members returned</dt>
              <dd>{summary.totalMembers}</dd>
            </div>
            {Object.entries(summary.byRole).map(([role, count]) => (
              <div key={role}>
                <dt className="text-gray-600">{role}</dt>
                <dd>{count}</dd>
              </div>
            ))}
          </dl>
          {members.length ? (
            <div className="mt-4 overflow-x-auto">
              <Table className="text-sm">
                <TableHeader className="border-y bg-gray-50 text-gray-600">
                  <TableRow>
                    {['Member', 'Email', 'Role'].map((heading) => (
                      <TableCell
                        key={heading}
                        isHeader
                        scope="col"
                        className={tableCell}
                      >
                        {heading}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-200">
                  {members.map(({ id, user, role }) => (
                    <TableRow key={id}>
                      <TableCell className={tableCell}>{user.name}</TableCell>
                      <TableCell className={tableCell}>{user.email}</TableCell>
                      <TableCell className={tableCell}>{role}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-600">No members found.</p>
          )}
        </SettingsCard>
      </div>
    </DashboardShell>
  );
}
