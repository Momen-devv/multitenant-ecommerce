import type { Metadata } from 'next';
import { EmailLinkForm } from '@/auth/email-link-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = { title: 'Verify your email' };

export default async function VerifyEmailPage({
  searchParams,
}: PageProps<'/verify-email'>) {
  const query = await searchParams;
  const verification =
    query.error !== undefined
      ? 'invalid'
      : query.verified === '1'
        ? 'verified'
        : undefined;
  return (
    <EmailLinkForm
      mode="verify"
      returnTo={getReturnPath(query.returnTo)}
      verification={verification}
    />
  );
}
