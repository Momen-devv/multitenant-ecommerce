import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { ProductStatus } from '@/dashboard/product-status';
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
import { getSharedCatalog } from '@/storefront/marketplace';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Store products' };

const cell = 'px-4 py-3 sm:px-6';

export default async function ManageProductsPage({
  searchParams,
}: PageProps<'/manage/products'>) {
  const access = await requireDashboardAccess('/manage/products', searchParams);
  if (!access.store || !access.canViewProducts) notFound();

  const query = await searchParams;
  const cursor = typeof query.cursor === 'string' ? query.cursor : undefined;
  const api = await getServerApi();
  const [{ body }, catalog] = await Promise.all([
    api
      .request('/api/v1/products', 'get', {
        query: { cursor, limit: 24 },
        headers: { 'x-expected-store-id': access.store.storeId },
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError) {
          if ([401, 403, 404].includes(error.status)) notFound();
          if (cursor && error.status === 400) redirect('/manage/products');
        }
        throw error;
      }),
    getSharedCatalog(),
  ]);
  const products = body.data?.items ?? [];
  const nextCursor =
    body.data?.pageInfo.hasNextPage && body.data.pageInfo.nextCursor;

  return (
    <DashboardShell access={access}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link
          href="/manage/products/new"
          prefetch={false}
          className={buttonVariants()}
        >
          New Product
        </Link>
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {products.length ? (
          <div className="overflow-x-auto">
            <Table className="text-left text-sm">
              <TableHeader className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <TableRow>
                  {['Name', 'Slug', 'Categories', 'Status'].map((heading) => (
                    <TableCell
                      key={heading}
                      isHeader
                      scope="col"
                      className={cell}
                    >
                      {heading}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell isHeader scope="row" className={cell}>
                      <Link
                        href={`/manage/products/${product.id}`}
                        prefetch={false}
                        className="font-medium text-brand-600 hover:underline"
                      >
                        {product.name}
                      </Link>
                    </TableCell>
                    <TableCell className={cell}>{product.slug}</TableCell>
                    <TableCell className={cell}>
                      {catalog?.categories.find(
                        ({ id }) => id === product.catalogCategoryId,
                      )?.name ??
                        (product.categories
                          ?.map(({ name }) => name)
                          .join(', ') ||
                          'None')}
                    </TableCell>
                    <TableCell className={cell}>
                      <ProductStatus status={product.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="p-6 text-sm text-gray-600">
            {cursor ? 'There are no more Products.' : 'No active Products yet.'}
          </p>
        )}
        {(cursor || nextCursor) && (
          <nav
            aria-label="Product pages"
            className="flex justify-end gap-2 border-t border-gray-200 p-4"
          >
            {cursor && (
              <Link
                href="/manage/products"
                prefetch={false}
                className={buttonVariants({ variant: 'outline' })}
              >
                First page
              </Link>
            )}
            {nextCursor && (
              <Link
                href={{
                  pathname: '/manage/products',
                  query: { cursor: nextCursor },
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
