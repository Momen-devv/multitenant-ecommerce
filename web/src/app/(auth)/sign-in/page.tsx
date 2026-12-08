import type { Metadata } from 'next';
import { getAuthCapabilities } from '@/auth/capabilities';
import { CredentialsForm } from '@/auth/credentials-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = { title: 'Sign in' };

export default async function SignInPage({
  searchParams,
}: PageProps<'/sign-in'>) {
  const [query, available] = await Promise.all([
    searchParams,
    getAuthCapabilities(),
  ]);
  return (
    <CredentialsForm
      mode="sign-in"
      returnTo={getReturnPath(query.returnTo)}
      socialFailed={query.error !== undefined}
      passwordChanged={query.passwordChanged === '1'}
      available={available}
    />
  );
}
