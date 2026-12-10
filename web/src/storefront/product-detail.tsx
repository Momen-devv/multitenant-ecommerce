'use client';

import { Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState, type ReactNode } from 'react';
import { useCartCount } from '@/cart/cart-count';
import {
  cartData,
  cartErrorMessage,
  cartItemEndpoint,
  readStoreCart,
} from '@/cart/api';
import { FavoriteButton } from '@/favorites/favorite-button';
import { api, ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { authHref } from '@/lib/auth/navigation';
import { playConfirmation } from './confirmation-animation';
import { formatPrice } from './product-display';
import { ProductGallery } from './product-gallery';
import { Button } from './ui/button';

type Product = components['schemas']['PublicProductResponseDto'];

// Adapted from the Epic Design Labs starter Product detail and pickers.
export function ProductDetail({
  product,
  productPath,
  initialVariantId,
  initialQuantity,
  checkoutAvailable,
  children,
}: {
  product: Product;
  productPath: string;
  initialVariantId?: string;
  initialQuantity: number;
  checkoutAvailable: boolean;
  children: ReactNode;
}) {
  const { update: updateCartCount } = useCartCount();
  const { options, variants } = product;
  const restoredVariant = variants.find(({ id }) => id === initialVariantId);
  const [selection, setSelection] = useState<Record<string, string>>(() => {
    const first =
      restoredVariant ??
      variants.find(({ available }) => available) ??
      variants[0];
    return Object.fromEntries(
      (first?.optionValues ?? []).map(({ optionId, optionValueId }) => [
        optionId,
        optionValueId,
      ]),
    );
  });
  const [quantity, setQuantity] = useState(
    restoredVariant ? initialQuantity : 1,
  );
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  function findVariant(valuesByOption: Record<string, string>) {
    return variants.find(
      ({ optionValues }) =>
        optionValues.length === options.length &&
        options.every(({ id }) =>
          optionValues.some(
            ({ optionId, optionValueId }) =>
              optionId === id && optionValueId === valuesByOption[id],
          ),
        ),
    );
  }

  const selectedVariant = findVariant(selection);
  const available = selectedVariant?.available ?? false;
  const lowStockQuantity = selectedVariant?.lowStockQuantity;
  const compareAt = selectedVariant?.compareAtPrice;

  async function addToCart(button: HTMLButtonElement) {
    if (!checkoutAvailable || !selectedVariant?.available || submitting.current)
      return;
    const { id: variantId } = selectedVariant;
    const { storeId } = product;
    submitting.current = true;
    setPending(true);
    setAdded(false);
    setError('');
    try {
      const cart = await readStoreCart(api, storeId);
      const existing = cart.items.find((item) => item.variantId === variantId);
      const total = (existing?.quantity ?? 0) + quantity;
      if (total > 99) {
        setError('You can have up to 99 of this variant in your Cart.');
        return;
      }
      const { body } = await api.request(cartItemEndpoint, 'put', {
        params: { storeId, variantId },
        body: { quantity: total, version: cart.version },
      });
      updateCartCount(cartData(body));
      setAdded(true);
      playConfirmation(button);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        const query = new URLSearchParams({
          variant: variantId,
          quantity: String(quantity),
        });
        window.location.assign(authHref('/sign-in', `${productPath}?${query}`));
        return;
      }
      setError(
        error instanceof ApiError && error.code === 'STALE_VERSION'
          ? 'Your Cart changed. Try adding this item again.'
          : cartErrorMessage(error),
      );
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <div className="mt-6 grid items-start gap-8 md:grid-cols-2 lg:gap-16">
      <ProductGallery images={product.images} productName={product.name} />
      <div className="min-w-0">
        <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
        <div aria-live="polite" aria-atomic="true" className="mt-4 space-y-2">
          {selectedVariant && (
            <p className="flex flex-wrap items-baseline gap-x-3 text-2xl font-semibold">
              <span>
                {formatPrice(selectedVariant.price, product.currency)}
              </span>
              {typeof compareAt === 'number' &&
                compareAt > selectedVariant.price && (
                  <del className="text-base font-normal text-muted-foreground">
                    {formatPrice(compareAt, product.currency)}
                  </del>
                )}
            </p>
          )}
        </div>
        {product.description && (
          <p className="mt-4 whitespace-pre-wrap text-muted-foreground">
            {product.description}
          </p>
        )}
        <div className="mt-6 space-y-4">
          {options.map(({ id, name, values }) => (
            <fieldset key={id} disabled={pending}>
              <legend className="text-sm font-medium">{name}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {values.map(({ id: valueId, value }) => {
                  const variant = findVariant({ ...selection, [id]: valueId });
                  const availabilityStyle = variant?.available
                    ? ''
                    : 'bg-muted text-muted-foreground line-through';

                  return (
                    <label key={valueId} className="cursor-pointer">
                      <input
                        type="radio"
                        name={id}
                        value={valueId}
                        checked={selection[id] === valueId}
                        onChange={() => {
                          setSelection((previous) => ({
                            ...previous,
                            [id]: valueId,
                          }));
                          setQuantity(1);
                          setAdded(false);
                          setError('');
                        }}
                        className="peer sr-only"
                      />
                      <span
                        className={`block rounded-md border border-border px-3 py-1.5 text-sm transition-colors hover:border-foreground peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${availabilityStyle}`}
                      >
                        {value}
                        {!variant?.available && (
                          <span className="sr-only">
                            {variant
                              ? ' (out of stock)'
                              : ' (unavailable with current selection)'}
                          </span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
        <div className="mt-6">{children}</div>
        <fieldset
          disabled={!checkoutAvailable || !available || pending}
          className="mt-6"
        >
          <legend className="text-sm font-medium">Quantity</legend>
          <div className="mt-2 flex w-fit items-center overflow-hidden rounded-md border border-border">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              onClick={() => setQuantity(quantity - 1)}
              className="grid size-10 place-items-center hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-40"
            >
              <Minus aria-hidden="true" className="size-4" />
            </button>
            <output
              aria-label="Selected quantity"
              className="grid size-10 place-items-center border-x border-border text-sm font-medium tabular-nums"
            >
              {quantity}
            </output>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= 99}
              onClick={() => setQuantity(quantity + 1)}
              className="grid size-10 place-items-center hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:opacity-40"
            >
              <Plus aria-hidden="true" className="size-4" />
            </button>
          </div>
        </fieldset>
        <p
          role="status"
          className="mt-4 text-sm font-medium text-muted-foreground"
        >
          {available
            ? lowStockQuantity != null
              ? `Only ${lowStockQuantity} left`
              : 'In stock'
            : selectedVariant
              ? 'Out of stock'
              : variants.length
                ? 'This combination is unavailable'
                : 'Currently unavailable'}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            size="lg"
            disabled={!checkoutAvailable || !available || pending}
            onClick={(event) => void addToCart(event.currentTarget)}
          >
            {pending ? 'Adding to Cart…' : 'Add to Cart'}
          </Button>
          {added && (
            <p role="status" className="text-sm">
              Added to Cart.{' '}
              <Link
                href="/cart"
                prefetch={false}
                className="font-medium underline"
              >
                View Cart
              </Link>
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="mt-4">
          <FavoriteButton productId={product.id} name={product.name} />
        </div>
      </div>
    </div>
  );
}
