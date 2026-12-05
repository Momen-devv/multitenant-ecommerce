import type { Metadata } from 'next';
import Link from 'next/link';
import { readStoreCart } from '@/cart/api';
import { CartView } from '@/cart/cart-view';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { authHref } from '@/lib/auth/navigation';
import { Button } from '@/storefront/ui/button';

export const metadata: Metadata = { title: 'Cart' };

export default async function CartPage() {
  const carts = await loadCarts();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Cart</h1>
      {carts ? (
        <CartView initialCarts={carts} />
      ) : (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Sign in to view your Store carts.
          </p>
          <Button asChild>
            <Link href={authHref('/sign-in', '/cart')}>Sign in</Link>
          </Button>
        </div>
      )}
    </div>
  );
}

async function loadCarts() {
  const api = await getServerApi();
  try {
    const { body } = await api.request('/api/v1/users/me/carts', 'get');
    if (!body.data) throw new Error('Missing shopper carts');
    const carts = await Promise.all(
      body.data.items.map(({ storeId }) =>
        readStoreCart(api, storeId).catch((error: unknown) => {
          if (error instanceof ApiError && error.status === 404) return null;
          throw error;
        }),
      ),
    );
    return carts.flatMap((cart) => (cart?.items.length ? [cart] : []));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
