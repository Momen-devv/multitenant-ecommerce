import type { ReactNode } from 'react';
import { StorefrontShell } from '@/storefront/storefront-shell';

export default function MarketplaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
