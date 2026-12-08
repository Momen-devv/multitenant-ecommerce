import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckoutAddresses } from '@/addresses/checkout-addresses';
import { checkoutPath } from '@/addresses/links';
import { loadAddresses } from '@/addresses/load-addresses';
import { readStoreCart } from '@/cart/api';
import { attemptHref } from '@/checkout/api';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireSession } from '@/lib/auth/require-session';
import { formatPrice } from '@/storefront/product-display';

export const metadata: Metadata = { title: 'Checkout' };

export default async function CheckoutPage({
  params,
  searchParams,
}: PageProps<'/checkout/[storeId]'>) {
  const { storeId } = await params;
  const path = checkoutPath(storeId);
  if (!path) notFound();
  await requireSession(path, searchParams);
  const api = await getServerApi();
  const cart = await readStoreCart(api, storeId).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const { version } = await searchParams;
  const cartChanged =
    typeof version === 'string' && version !== String(cart.version);
  const cartIssue = !cart.items.length
    ? 'Your Cart for this Store is empty.'
    : cart.activeCheckout
      ? 'This Cart has a checkout in progress.'
      : cart.items.some(({ availability }) => availability !== 'available')
        ? 'Some items in this Cart are unavailable. Update the Cart to continue.'
        : null;
  const checkout = cartIssue
    ? null
    : await Promise.all([loadAddresses(), loadCheckoutOptions(storeId)]);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
      <section className="space-y-3 rounded-lg border border-border p-4">
        <h2 className="text-lg font-semibold">{cart.storeName}</h2>
        {cart.items.length > 0 && (
          <ul className="divide-y divide-border text-sm">
            {cart.items.map((item) => (
              <li
                key={item.variantId}
                className="flex justify-between gap-4 py-2"
              >
                <span>
                  {item.name} · {item.variantTitle} × {item.quantity}
                </span>
                <span>{formatPrice(item.lineTotal, cart.currency)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="flex justify-between font-semibold">
          <span>Subtotal</span>
          <span>{formatPrice(cart.subtotal, cart.currency)}</span>
        </p>
        {cartChanged && (
          <p role="status" className="text-sm">
            Your Cart changed. Review the current items and subtotal.
          </p>
        )}
        {cartIssue && (
          <p role="status" className="text-sm">
            {cartIssue}{' '}
            {cart.activeCheckout && (
              <Link
                className="underline"
                href={attemptHref(cart.activeCheckout.attemptId)}
              >
                View checkout
              </Link>
            )}
          </p>
        )}
        <Link
          href="/cart"
          prefetch={false}
          className="inline-block text-sm underline"
        >
          Back to Cart
        </Link>
      </section>
      {checkout && (
        <CheckoutAddresses
          key={storeId}
          addresses={checkout[0]}
          storeId={storeId}
          options={checkout[1]}
          version={cart.version}
        />
      )}
    </div>
  );
}

async function loadCheckoutOptions(storeId: string) {
  const api = await getServerApi();
  try {
    const { body } = await api.request(
      '/api/v1/stores/{storeId}/checkout-options',
      'get',
      {
        params: { storeId },
      },
    );
    if (!body.data) throw new Error('Missing Store checkout options');
    return body.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
