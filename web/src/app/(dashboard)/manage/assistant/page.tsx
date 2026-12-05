import type { Metadata } from 'next';
import Link from 'next/link';
import { SettingsCard } from '@/dashboard/settings-card';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Store assistant' };

export default async function StoreAssistantPage({
  searchParams,
}: PageProps<'/manage/assistant'>) {
  const access = await requireDashboardAccess(
    '/manage/assistant',
    searchParams,
  );
  const { store } = access;

  return (
    <DashboardShell access={access}>
      <h1 className="text-2xl font-semibold">Store assistant</h1>
      {store && access.canManageStoreProfile ? (
        <p className="mt-2 text-sm text-gray-600">
          Use the Assistant button to manage {store.storeName}.
        </p>
      ) : (
        <SettingsCard labelledBy="assistant-access" className="mt-6 max-w-xl">
          <h2 id="assistant-access" className="font-semibold">
            Store access
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Select a Store where you are an owner to use the Store assistant.
          </p>
          <Link
            href="/manage"
            className="mt-3 inline-block text-sm font-medium text-brand-600 hover:underline"
          >
            Store management
          </Link>
        </SettingsCard>
      )}
    </DashboardShell>
  );
}
