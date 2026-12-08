import type { Metadata } from 'next';
import Link from 'next/link';
import { DashboardShell } from '@/dashboard/shell';
import { buttonVariants } from '@/dashboard/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/dashboard/ui/table';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import {
  readPlatformPlans,
  requirePlatformPlansAccess,
} from '@/platform-plans/server';
import { tableCell } from '@/platform-users/display';

export const metadata: Metadata = { title: 'Platform plans' };

const path = '/admin/plans';

export default async function PlatformPlansPage({
  searchParams,
}: PageProps<'/admin/plans'>) {
  const access = await requirePlatformPlansAccess(path, searchParams);
  const query = await searchParams;
  const cursor = typeof query.cursor === 'string' ? query.cursor : undefined;
  const api = await getServerApi();
  const page = await readPlatformPlans(async () => {
    try {
      const { body } = await api.request('/api/v1/platform/plans', 'get', {
        query: { cursor, limit: 20, sort: '-createdAt' },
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
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Platform plans</h1>
        <Link href="/admin/plans/new" className={buttonVariants()}>
          Create plan
        </Link>
      </header>
      <section
        aria-label="Plans"
        className="mt-6 rounded-2xl border border-gray-200 bg-white"
      >
        {page?.items.length ? (
          <div className="overflow-x-auto rounded-t-2xl">
            <Table className="text-sm">
              <TableHeader className="border-b bg-gray-50 text-gray-600">
                <TableRow>
                  {['Plan', 'Activation', 'Provisioning', 'Active prices'].map(
                    (heading) => (
                      <TableCell
                        key={heading}
                        isHeader
                        scope="col"
                        className={tableCell}
                      >
                        {heading}
                      </TableCell>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-200">
                {page.items.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className={tableCell}>
                      <Link
                        href={`/admin/plans/${plan.id}`}
                        prefetch={false}
                        className="font-medium text-brand-600 hover:underline"
                      >
                        {plan.name}
                      </Link>
                      <p className="text-gray-600">{plan.code}</p>
                    </TableCell>
                    <TableCell className={tableCell}>
                      {plan.isActive ? 'Active' : 'Inactive'}
                    </TableCell>
                    <TableCell className={tableCell}>
                      <span className="capitalize">
                        {plan.provisioningStatus}
                      </span>
                    </TableCell>
                    <TableCell className={tableCell}>
                      {
                        plan.prices.filter(
                          (price) => price.isActive && price.stripePriceId,
                        ).length
                      }
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="p-4 text-sm text-gray-600">
            {page
              ? 'No plans found.'
              : 'This page link is invalid. Return to the first page.'}
          </p>
        )}
        {(cursor || nextCursor) && (
          <nav
            aria-label="Plan pages"
            className="flex gap-2 border-t border-gray-200 p-4"
          >
            {cursor && (
              <Link
                href={path}
                className={buttonVariants({ variant: 'outline' })}
              >
                First page
              </Link>
            )}
            {nextCursor && (
              <Link
                href={{ pathname: path, query: { cursor: nextCursor } }}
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
