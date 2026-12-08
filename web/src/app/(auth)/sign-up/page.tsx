import type { Metadata } from 'next';
import { getAuthCapabilities } from '@/auth/capabilities';
import { CredentialsForm } from '@/auth/credentials-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = { title: 'Sign up' };

export default async function SignUpPage({
  searchParams,
}: PageProps<'/sign-up'>) {
  const [query, available] = await Promise.all([
    searchParams,
    getAuthCapabilities(),
  ]);
  return (
    <CredentialsForm
      mode="sign-up"
      returnTo={getReturnPath(query.returnTo)}
      socialFailed={query.error !== undefined}
      available={available}
    />
  );
}
