import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Platform assistant' };

export default async function PlatformAssistantPage({
  searchParams,
}: PageProps<'/admin/assistant'>) {
  const access = await requireDashboardAccess('/admin/assistant', searchParams);
  if (!access.isSuperAdmin) notFound();

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Platform assistant</h1>
      <p className="mt-2 text-sm text-gray-600">
        Use the Assistant button to manage platform users and Stores.
      </p>
    </DashboardShell>
  );
}
