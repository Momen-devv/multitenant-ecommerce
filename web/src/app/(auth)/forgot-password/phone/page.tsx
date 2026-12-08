import type { Metadata } from 'next';
import { getAuthCapabilities } from '@/auth/capabilities';
import { PhoneAuthForm } from '@/auth/phone-auth-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = { title: 'Reset password by SMS' };

export default async function PhonePasswordResetPage({
  searchParams,
}: PageProps<'/forgot-password/phone'>) {
  const [query, available] = await Promise.all([
    searchParams,
    getAuthCapabilities(),
  ]);
  return (
    <PhoneAuthForm
      mode="reset"
      returnTo={getReturnPath(query.returnTo)}
      sms={available?.sms ?? null}
    />
  );
}
