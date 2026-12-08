import '@fontsource-variable/inter';
import { CartCountProvider } from '@/cart/cart-count';
import { getServerApi } from '@/lib/api/server';
import { getStorefrontUser } from '@/storefront/storefront-session';
import type { ReactNode } from 'react';

export default async function StoreLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getStorefrontUser();
  const quantities = user
    ? await (await getServerApi())
        .request('/api/v1/users/me/carts', 'get')
        .then(
          ({ body }) =>
            Object.fromEntries(
              (body.data?.items ?? []).map(({ storeId, quantityCount }) => [
                storeId,
                quantityCount,
              ]),
            ),
          () => ({}),
        )
    : {};

  return (
    <div className="storefront storefront-theme">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <CartCountProvider
        key={user?.id ?? 'guest'}
        initialQuantities={quantities}
      >
        {children}
      </CartCountProvider>
    </div>
  );
}
