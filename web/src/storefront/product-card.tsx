import { ImageIcon } from 'lucide-react';
import Link from 'next/link';
import { FavoriteButton } from '@/favorites/favorite-button';
import type { components } from '@/lib/api/schema';
import { CatalogImage } from './catalog-image';
import { formatPrice, storeHref } from './product-display';

type Product = components['schemas']['PublicProductListItemResponseDto'];

// Adapted from the Epic Design Labs starter Product card.
export function ProductCard({
  product,
  storeSlug,
  storeName,
  headingLevel: Heading = 'h2',
}: {
  product: Product;
  storeSlug: string;
  storeName?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const store = storeHref(storeSlug);
  const image = product.image;
  const compareAt = product.compareAtPrice;

  return (
    <article className="relative">
      <Link
        href={`${store}/products/${encodeURIComponent(product.slug)}`}
        prefetch={false}
        className="group block rounded-lg focus-visible:outline-2"
      >
        <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-muted">
          <CatalogImage
            src={
              typeof image?.publicUrl === 'string' ? image.publicUrl : undefined
            }
            alt={typeof image?.altText === 'string' ? image.altText : ''}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            fallback={
              <ImageIcon
                aria-hidden="true"
                className="size-6 text-muted-foreground"
              />
            }
          />
        </div>
        <Heading className="mt-3 text-sm font-semibold group-hover:underline">
          {product.name}
        </Heading>
      </Link>
      <div className="absolute top-2 right-2">
        <FavoriteButton productId={product.id} name={product.name} iconOnly />
      </div>
      {storeName && (
        <Link
          href={store}
          prefetch={false}
          className="mt-1 inline-block text-sm text-muted-foreground hover:underline"
        >
          {storeName}
        </Link>
      )}
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-sm font-medium">
        <span>{formatPrice(product.price, product.currency)}</span>
        {typeof compareAt === 'number' && compareAt > product.price && (
          <del className="text-xs text-muted-foreground">
            {formatPrice(compareAt, product.currency)}
          </del>
        )}
      </p>
    </article>
  );
}
