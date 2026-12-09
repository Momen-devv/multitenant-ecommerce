import { redirect } from 'next/navigation';
import { accountProfilePath } from '@/lib/navigation';

export default function AccountPage() {
  redirect(accountProfilePath);
}
