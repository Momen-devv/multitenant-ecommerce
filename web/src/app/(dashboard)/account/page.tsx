import type { Metadata } from 'next';
import Link from 'next/link';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Account' };

export default async function AccountPage({
  searchParams,
}: PageProps<'/account'>) {
  const access = await requireDashboardAccess('/account', searchParams);

  return (
    <DashboardShell access={access}>
      {!access.store && (
        <Link
          href="/manage"
          className="float-right text-sm font-medium text-brand-600 hover:underline"
        >
          Open a Store
        </Link>
      )}
      <h1 className="text-2xl font-semibold">Account</h1>
      <section className="mt-5 space-y-2 rounded-lg border border-border bg-white p-5">
        <h2 className="text-lg font-semibold">Orders</h2>
        <Link href="/account/orders" className="text-sm underline">
          View order history
        </Link>
      </section>
    </DashboardShell>
  );
}
