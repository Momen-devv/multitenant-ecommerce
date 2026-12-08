import Link from 'next/link';
import type { ReactNode } from 'react';
import { Footer } from './footer';
import { Header, type StoreBrand } from './header';
import { getStorefrontUser } from './storefront-session';

export async function StorefrontShell({
  children,
  store,
}: {
  children: ReactNode;
  store?: StoreBrand;
}) {
  const user = await getStorefrontUser();

  return (
    <>
      <Header
        store={store}
        user={user ? { name: user.name, image: user.image } : undefined}
      />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      {store ? (
        <footer className="border-t bg-background">
          <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground hover:underline"
            >
              Browse marketplace
            </Link>
          </div>
        </footer>
      ) : (
        <Footer />
      )}
    </>
  );
}
