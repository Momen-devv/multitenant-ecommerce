import type { Metadata } from 'next';
import { ProfileSettings } from '@/account/profile-settings';
import { DashboardShell } from '@/dashboard/shell';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Profile' };

export default async function AccountProfilePage({
  searchParams,
}: PageProps<'/account/profile'>) {
  const access = await requireDashboardAccess('/account/profile', searchParams);
  const api = await getServerApi();
  const { body } = await api.request('/api/v1/users/profile', 'get');
  const { name, email, image } = body.data.sessionUser;

  return (
    <DashboardShell access={access}>
      <h1 className="mb-5 text-2xl font-semibold">Profile</h1>
      <ProfileSettings name={name} email={email} image={image} />
    </DashboardShell>
  );
}
