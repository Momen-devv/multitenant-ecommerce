import type { Metadata } from 'next';
import { ResetPasswordForm } from '@/auth/reset-password-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = {
  title: 'Reset your password',
  referrer: 'no-referrer',
};

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<'/reset-password'>) {
  const query = await searchParams;
  const token =
    query.error === undefined && typeof query.token === 'string'
      ? query.token
      : undefined;
  return (
    <ResetPasswordForm
      key={token}
      token={token}
      returnTo={getReturnPath(query.returnTo)}
    />
  );
}
