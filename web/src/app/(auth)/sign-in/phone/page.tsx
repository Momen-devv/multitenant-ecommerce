import type { Metadata } from 'next';
import { PhoneAuthForm } from '@/auth/phone-auth-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = { title: 'Sign in with phone' };

export default async function PhoneSignInPage({
  searchParams,
}: PageProps<'/sign-in/phone'>) {
  const query = await searchParams;
  return (
    <PhoneAuthForm mode="sign-in" returnTo={getReturnPath(query.returnTo)} />
  );
}
