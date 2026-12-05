import type { Metadata } from 'next';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { NotificationInbox } from '@/notifications/inbox';

const pathname = '/account/notifications';
export const metadata: Metadata = { title: 'Notifications' };

export default async function NotificationsPage({
  searchParams,
}: PageProps<typeof pathname>) {
  const access = await requireDashboardAccess(pathname, searchParams);
  const { view, id } = await searchParams;

  return (
    <DashboardShell access={access}>
      <NotificationInbox
        view={view === 'archive' || view === 'unread' ? view : 'inbox'}
        id={typeof id === 'string' ? id : undefined}
      />
    </DashboardShell>
  );
}
