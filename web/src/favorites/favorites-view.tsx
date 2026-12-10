'use client';

import { Heart } from 'lucide-react';
import Link from 'next/link';
import { authHref } from '@/lib/auth/navigation';
import { CatalogImage } from '@/storefront/catalog-image';
import { storeHref } from '@/storefront/product-display';
import { Button } from '@/storefront/ui/button';
import { FavoriteButton } from './favorite-button';
import { useFavorites } from './favorites-provider';

export function FavoritesView() {
  const { signedIn, favorites, failed, reload } = useFavorites();
  if (!signedIn) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">
          Sign in to save and view your favorite products.
        </p>
        <Button asChild>
          <Link href={authHref('/sign-in', '/favorites')}>Sign in</Link>
        </Button>
      </div>
    );
  }
  if (failed) {
    return (
      <div className="space-y-4">
        <p role="alert">Your favorites could not be loaded.</p>
        <Button variant="outline" onClick={reload}>
          Try again
        </Button>
      </div>
    );
  }
  if (!favorites) return <p role="status">Loading favorites…</p>;

  return (
    <div className="space-y-4">
      <p role="status" className="text-sm text-muted-foreground">
        {favorites.items.length} of {favorites.limit} products saved
      </p>
      {favorites.items.length ? (
        <ul className="divide-y rounded-lg border">
          {favorites.items.map(({ productId, product }) => (
            <li
              key={productId}
              className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4"
            >
              <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-md bg-muted sm:size-18">
                <CatalogImage
                  src={product?.imageUrl ?? undefined}
                  alt=""
                  sizes="72px"
                  fallback={
                    <Heart
                      aria-hidden="true"
                      className="size-5 text-muted-foreground"
                    />
                  }
                />
              </div>
              <div className="min-w-0 flex-1">
                {product ? (
                  <>
                    <Link
                      href={`${storeHref(product.storeSlug)}/products/${encodeURIComponent(product.slug)}`}
                      prefetch={false}
                      className="font-medium hover:underline [overflow-wrap:anywhere]"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {product.storeName}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    This product is currently unavailable.
                  </p>
                )}
              </div>
              <FavoriteButton
                productId={productId}
                name={product?.name ?? 'unavailable product'}
                removeOnly
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-4 rounded-lg border p-6">
          <p className="text-muted-foreground">
            Use the heart on any product to save it here.
          </p>
          <Button asChild variant="outline">
            <Link href="/search">Browse products</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
