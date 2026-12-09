import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PlatformCatalog } from '@/dashboard/platform-catalog';
import { DashboardShell } from '@/dashboard/shell';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Platform catalog' };

export default async function PlatformCatalogPage({
  searchParams,
}: PageProps<'/admin/catalog'>) {
  const access = await requireDashboardAccess('/admin/catalog', searchParams);
  if (!access.isSuperAdmin) notFound();
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/catalog', 'get');

  return (
    <DashboardShell access={access}>
      <h1 className="mb-5 text-2xl font-semibold">Platform catalog</h1>
      {body.data && <PlatformCatalog catalog={body.data} />}
    </DashboardShell>
  );
}
