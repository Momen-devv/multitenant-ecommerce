import type { Metadata } from 'next';
import { EmailLinkForm } from '@/auth/email-link-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = { title: 'Reactivate account' };

export default async function ReactivateAccountPage({
  searchParams,
}: PageProps<'/reactivate-account'>) {
  const query = await searchParams;
  return (
    <EmailLinkForm
      mode="reactivate"
      returnTo={getReturnPath(query.returnTo)}
      deactivated={query.deactivated === '1'}
    />
  );
}
