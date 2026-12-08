import type { Metadata } from 'next';
import { EmailLinkForm } from '@/auth/email-link-form';
import { getReturnPath } from '@/lib/auth/navigation';

export const metadata: Metadata = { title: 'Forgot password' };

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<'/forgot-password'>) {
  const query = await searchParams;
  return (
    <EmailLinkForm mode="reset" returnTo={getReturnPath(query.returnTo)} />
  );
}
