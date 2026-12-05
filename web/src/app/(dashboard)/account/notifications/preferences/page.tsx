import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { NotificationPreferences } from '@/notifications/preferences';

const pathname = '/account/notifications/preferences';
export const metadata: Metadata = { title: 'Notification email preferences' };

export default async function PreferencesPage({
  searchParams,
}: PageProps<typeof pathname>) {
  const access = await requireDashboardAccess(pathname, searchParams);
  const { storeId } = await searchParams;

  return (
    <DashboardShell access={access}>
      <NotificationPreferences
        storeId={typeof storeId === 'string' ? storeId : undefined}
        activeStore={
          access.store
            ? { id: access.store.storeId, name: access.store.storeName }
            : undefined
        }
      />
    </DashboardShell>
  );
}
