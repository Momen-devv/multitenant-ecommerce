import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { listCategories } from '@/dashboard/load-categories';
import { ManageCategories } from '@/dashboard/manage-categories';
import { DashboardShell } from '@/dashboard/shell';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Store categories' };

export default async function ManageCategoriesPage({
  searchParams,
}: PageProps<'/manage/categories'>) {
  const access = await requireDashboardAccess(
    '/manage/categories',
    searchParams,
  );
  const activeStore = access.store;
  if (!access.canManageCategories || !activeStore) return notFound();
  const { storeId } = activeStore;

  const api = await getServerApi();
  const [profile, categories] = await Promise.all([
    api.request('/api/v1/stores/me', 'get'),
    listCategories(api, storeId),
  ]).catch((error: unknown) => {
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
      notFound();
    }
    throw error;
  });
  const store = profile.body.data;
  if (!store || store.id !== storeId) return notFound();

  return (
    <DashboardShell access={access}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Categories</h1>
        <Link
          href={`/stores/${store.slug}`}
          prefetch={false}
          className="text-sm font-medium text-brand-600 hover:underline"
        >
          View storefront
        </Link>
      </div>
      <ManageCategories
        categories={categories}
        storeId={store.id}
        storeSlug={store.slug}
      />
    </DashboardShell>
  );
}
