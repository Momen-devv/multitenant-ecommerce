import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { buttonVariants } from '@/dashboard/ui/button';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { groupCatalogLeaves } from '@/lib/shared-catalog';

export const metadata: Metadata = { title: 'Catalog categories' };

export default async function ManageCategoriesPage({
  searchParams,
}: PageProps<'/manage/categories'>) {
  const access = await requireDashboardAccess(
    '/manage/categories',
    searchParams,
  );
  if (!access.canManageCategories) notFound();
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/catalog', 'get');
  const categories = body.data?.categories ?? [];
  const groups = groupCatalogLeaves(categories);

  return (
    <DashboardShell access={access}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Catalog categories</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Browse categories from the shared marketplace catalog. Open a
            product to assign or change its category.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {access.isSuperAdmin && (
            <Link
              href="/admin/catalog"
              className={buttonVariants({ variant: 'outline' })}
            >
              Manage platform catalog
            </Link>
          )}
          <Link href="/manage/products" className={buttonVariants()}>
            View products
          </Link>
        </div>
      </div>
      {groups.length === 0 && (
        <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
          The marketplace catalog has no categories yet.
        </p>
      )}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {groups.map(({ id, label, items }) => (
          <section
            key={id}
            className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
          >
            <h2 className="font-semibold">{label}</h2>
            {items.some(({ ancestors }) => ancestors.length > 0) && (
              <ul className="mt-2 space-y-2">
                {items.map(({ id, name, ancestors }) => (
                  <li key={id} className="text-sm">
                    {name}
                    {ancestors.length > 1 && (
                      <span className="block text-xs text-gray-600 dark:text-gray-300">
                        {ancestors.slice(1).join(' › ')}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </DashboardShell>
  );
}
