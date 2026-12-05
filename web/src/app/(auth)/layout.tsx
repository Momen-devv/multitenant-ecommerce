import '@fontsource-variable/inter';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="storefront-theme flex min-h-dvh flex-col bg-background px-6 py-8 sm:bg-muted">
      <main className="mx-auto my-auto w-full max-w-lg">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground hover:underline"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Back to marketplace
        </Link>
        <div className="sm:rounded-xl sm:border sm:bg-card sm:p-8 sm:shadow-sm">
          {children}
        </div>
      </main>
    </div>
  );
}
