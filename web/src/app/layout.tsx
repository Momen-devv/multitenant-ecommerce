import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import { ImpersonationBanner } from '@/auth/impersonation-banner';
import { SessionChangeListener } from '@/auth/session-change-listener';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Marketplace', template: '%s | Marketplace' },
  description: 'A marketplace for independent stores.',
  icons: { icon: '/dashboard/logo-icon.svg' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionChangeListener />
        {children}
        <Suspense>
          <ImpersonationBanner />
        </Suspense>
      </body>
    </html>
  );
}
