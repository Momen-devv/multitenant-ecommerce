'use client';

import Link from 'next/link';
import { attemptHref } from '@/checkout/api';
import { useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import { authHref } from '@/lib/auth/navigation';
import { formatPrice } from '@/storefront/product-display';
import { Button } from '@/storefront/ui/button';
import { useCartCount } from './cart-count';
import {
  cartData,
  cartErrorMessage,
  cartItemEndpoint,
  readStoreCart,
  storeCartEndpoint,
  type StoreCart,
} from './api';

export function CartView({ initialCarts }: { initialCarts: StoreCart[] }) {
  const { update: updateCartCount } = useCartCount();
  const [carts, setCarts] = useState(initialCarts);

  function updateCart(cart: StoreCart) {
    updateCartCount(cart);
    setCarts((current) =>
      cart.items.length
        ? current.map((previous) =>
            previous.storeId === cart.storeId ? cart : previous,
          )
        : current.filter(({ storeId }) => storeId !== cart.storeId),
    );
  }

  if (!carts.length) {
    return (
      <div className="space-y-4">
        <p role="status" className="text-muted-foreground">
          Your Cart is empty.
        </p>
        <Button asChild variant="outline">
          <Link href="/">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {carts.map((cart) => (
        <CartGroup key={cart.storeId} cart={cart} onChange={updateCart} />
      ))}
    </div>
  );
}

type CartChange =
  | { type: 'clear' }
  | { type: 'remove'; variantId: string }
  | { type: 'quantity'; variantId: string; quantity: number };

async function changeCart({ storeId, version }: StoreCart, change: CartChange) {
  if (change.type === 'clear') {
    const { body } = await api.request(storeCartEndpoint, 'delete', {
      params: { storeId },
      body: { version },
    });
    return cartData(body);
  }

  const params = { storeId, variantId: change.variantId };
  if (change.type === 'remove') {
    const { body } = await api.request(cartItemEndpoint, 'delete', {
      params,
      body: { version },
    });
    return cartData(body);
  }

  const { body } = await api.request(cartItemEndpoint, 'put', {
    params,
    body: { version, quantity: change.quantity },
  });
  return cartData(body);
}

function CartGroup({
  cart,
  onChange,
}: {
  cart: StoreCart;
  onChange: (cart: StoreCart) => void;
}) {
  const {
    storeId,
    storeName,
    items,
    currency,
    subtotal,
    version,
    activeCheckout,
  } = cart;
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [signedOut, setSignedOut] = useState(false);
  const [locked, setLocked] = useState(false);
  const hasActiveCheckout = Boolean(activeCheckout) || locked;
  const hasUnavailableItem = items.some(
    ({ availability }) => availability !== 'available',
  );

  async function change(change: CartChange) {
    if (submitting.current || signedOut || hasActiveCheckout) return;
    submitting.current = true;
    setPending(true);
    setError('');
    try {
      onChange(await changeCart(cart, change));
    } catch (error) {
      if (error instanceof ApiError && error.code === 'STALE_VERSION') {
        try {
          onChange(await readStoreCart(api, storeId));
          setError('This Cart changed. Review the latest items and try again.');
        } catch (refreshError) {
          if (refreshError instanceof ApiError && refreshError.status === 401) {
            setSignedOut(true);
          } else {
            setError('This Cart changed. Reload the page and try again.');
          }
        }
      } else if (error instanceof ApiError && error.status === 401) {
        setSignedOut(true);
      } else if (error instanceof ApiError && error.code === 'CART_LOCKED') {
        setLocked(true);
      } else {
        setError(cartErrorMessage(error));
      }
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <section
      aria-labelledby={`cart-${storeId}`}
      className="rounded-lg border border-border p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={`cart-${storeId}`} className="text-xl font-semibold">
          {storeName}
        </h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending || signedOut || hasActiveCheckout}
          onClick={() => void change({ type: 'clear' })}
        >
          Clear Cart
        </Button>
      </div>

      <ul
        aria-busy={pending}
        className="mt-4 divide-y divide-border border-y border-border"
      >
        {items.map((item) => (
          <li
            key={`${item.variantId}:${version}`}
            className="grid gap-3 py-4 sm:grid-cols-[1fr_auto]"
          >
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-muted-foreground">
                {item.variantTitle}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatPrice(item.unitPrice, currency)} each
              </p>
              {item.availability !== 'available' && (
                <p className="mt-1 text-sm text-destructive">
                  {item.availability === 'insufficient_stock'
                    ? 'Insufficient stock'
                    : 'Currently unavailable'}
                </p>
              )}
            </div>
            <div className="space-y-2 sm:text-right">
              <p className="font-medium tabular-nums">
                {formatPrice(item.lineTotal, currency)}
              </p>
              <form
                className="flex flex-wrap items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const quantity = Number(
                    new FormData(event.currentTarget).get('quantity'),
                  );
                  if (
                    Number.isInteger(quantity) &&
                    quantity >= 1 &&
                    quantity <= 99
                  ) {
                    void change({
                      type: 'quantity',
                      variantId: item.variantId,
                      quantity,
                    });
                  }
                }}
              >
                <label className="flex items-center gap-2 text-sm">
                  <span className="sr-only">
                    Quantity for {item.name}, {item.variantTitle}
                  </span>
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    max={99}
                    required
                    defaultValue={item.quantity}
                    disabled={pending || signedOut || hasActiveCheckout}
                    className="h-9 w-16 rounded-md border border-input px-2 disabled:opacity-50"
                  />
                </label>
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={pending || signedOut || hasActiveCheckout}
                >
                  Update
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={pending || signedOut || hasActiveCheckout}
                  onClick={() =>
                    void change({ type: 'remove', variantId: item.variantId })
                  }
                >
                  Remove
                </Button>
              </form>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">
          Subtotal{' '}
          <span className="ml-2 tabular-nums">
            {formatPrice(subtotal, currency)}
          </span>
        </p>
        {pending ? (
          <p role="status" className="text-sm text-muted-foreground">
            Updating Cart…
          </p>
        ) : !signedOut && !hasActiveCheckout && !hasUnavailableItem ? (
          <Button asChild>
            <Link
              href={`/checkout/${storeId}?version=${version}`}
              prefetch={false}
            >
              Checkout
            </Link>
          </Button>
        ) : null}
      </div>
      {signedOut && (
        <p role="alert" className="mt-3 text-sm">
          <Link className="underline" href={authHref('/sign-in', '/cart')}>
            Sign in
          </Link>{' '}
          to continue.
        </p>
      )}
      {hasActiveCheckout && (
        <p role="status" className="mt-3 text-sm">
          This Cart has a checkout in progress.{' '}
          <Link
            className="underline"
            href={
              activeCheckout
                ? attemptHref(activeCheckout.attemptId)
                : '/account/checkouts'
            }
          >
            View checkout
          </Link>
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
