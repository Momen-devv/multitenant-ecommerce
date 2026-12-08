import type { Metadata } from 'next';
import Link from 'next/link';
import { DashboardShell } from '@/dashboard/shell';
import { storeStatusLabel } from '@/dashboard/store-status';
import { buttonVariants } from '@/dashboard/ui/button';
import { Input } from '@/dashboard/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { selectClass, tableCell, userDate } from '@/platform-users/display';
import { CopyStoreSlug } from '@/platform-stores/copy-store-slug';
import {
  storesPath,
  storeFilters,
  storeSorts,
  storeStatuses,
} from '@/platform-stores/display';
import {
  readPlatformStores,
  requirePlatformStoresAccess,
} from '@/platform-stores/server';

export const metadata: Metadata = { title: 'Platform stores' };

export default async function PlatformStoresPage({
  searchParams,
}: PageProps<'/admin/stores'>) {
  const access = await requirePlatformStoresAccess(storesPath, searchParams);
  const filters = storeFilters(await searchParams);
  const { cursor, search, sort, status } = filters;
  const api = await getServerApi();
  const page = await readPlatformStores(async () => {
    try {
      const { body } = await api.request('/api/v1/platform/stores', 'get', {
        query: {
          cursor,
          search,
          sort,
          filter: status ? { status: { eq: status } } : undefined,
        },
      });
      return body.data;
    } catch (error) {
      if (cursor && error instanceof ApiError && error.status === 400)
        return null;
      throw error;
    }
  });
  const nextCursor = page?.pageInfo.hasNextPage
    ? page.pageInfo.nextCursor
    : null;

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Platform stores</h1>
      <section
        aria-label="Stores"
        className="mt-6 rounded-2xl border border-gray-200 bg-white"
      >
        <form
          action={storesPath}
          key={JSON.stringify([search, status, sort])}
          className="flex flex-wrap items-end gap-3 p-4"
        >
          <label className="grid gap-1.5 text-sm font-medium">
            Search by name or slug
            <Input
              name="search"
              type="search"
              defaultValue={search}
              minLength={2}
              maxLength={100}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Status
            <select
              name="status"
              className={selectClass}
              defaultValue={status ?? ''}
            >
              <option value="">All statuses</option>
              {storeStatuses.map((value) => (
                <option key={value} value={value}>
                  {storeStatusLabel(value)}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Sort by
            <select
              name="sort"
              className={selectClass}
              defaultValue={sort ?? ''}
            >
              {storeSorts.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className={buttonVariants({ variant: 'outline' })}
          >
            Apply
          </button>
          <Link
            href={storesPath}
            prefetch={false}
            className={buttonVariants({ variant: 'ghost' })}
          >
            Clear
          </Link>
        </form>
        {page?.items.length ? (
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader className="border-y bg-gray-50 text-gray-600">
                <TableRow>
                  {['Store', 'Owner', 'Status', 'Created'].map((heading) => (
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
                {page.items.map((store) => (
                  <TableRow key={store.id}>
                    <TableCell className={tableCell}>
                      <Link
                        href={{
                          pathname: `${storesPath}/${store.id}`,
                          query: filters,
                        }}
                        prefetch={false}
                        className="font-medium text-brand-600 hover:underline"
                      >
                        {store.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-x-2">
                        <span className="break-all text-gray-600">
                          {store.slug}
                        </span>
                        <CopyStoreSlug key={store.slug} slug={store.slug} />
                      </div>
                    </TableCell>
                    <TableCell className={tableCell}>
                      {store.owner.name}
                      <p className="text-gray-600">{store.owner.email}</p>
                    </TableCell>
                    <TableCell className={tableCell}>
                      {storeStatusLabel(store.status)}
                    </TableCell>
                    <TableCell className={tableCell}>
                      <time dateTime={store.createdAt}>
                        {userDate(store.createdAt)}
                      </time>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="border-t border-gray-200 p-4 text-sm text-gray-600">
            {page
              ? 'No stores found on this page.'
              : 'This page link is invalid. Return to the first page.'}
          </p>
        )}
        {(cursor || nextCursor) && (
          <nav
            aria-label="Store pages"
            className="flex gap-2 border-t border-gray-200 p-4"
          >
            {cursor && (
              <Link
                href={{ pathname: storesPath, query: { search, status, sort } }}
                prefetch={false}
                className={buttonVariants({ variant: 'outline' })}
              >
                First page
              </Link>
            )}
            {nextCursor && (
              <Link
                href={{
                  pathname: storesPath,
                  query: { ...filters, cursor: nextCursor },
                }}
                prefetch={false}
                className={buttonVariants({ variant: 'outline' })}
              >
                Next page
              </Link>
            )}
          </nav>
        )}
      </section>
    </DashboardShell>
  );
}
