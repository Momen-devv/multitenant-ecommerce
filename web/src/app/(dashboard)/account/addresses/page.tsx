import type { Metadata } from 'next';
import { AddressBook } from '@/addresses/address-book';
import { checkoutPath } from '@/addresses/links';
import { loadAddresses } from '@/addresses/load-addresses';
import { DashboardShell } from '@/dashboard/shell';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';

export const metadata: Metadata = { title: 'Saved addresses' };

export default async function AddressesPage({
  searchParams,
}: PageProps<'/account/addresses'>) {
  const access = await requireDashboardAccess(
    '/account/addresses',
    searchParams,
  );
  const query = await searchParams;
  const addresses = await loadAddresses();

  return (
    <DashboardShell access={access}>
      <AddressBook
        addresses={addresses}
        checkout={checkoutPath(query.checkout)}
        addressId={
          typeof query.addressId === 'string' ? query.addressId : undefined
        }
      />
    </DashboardShell>
  );
}
