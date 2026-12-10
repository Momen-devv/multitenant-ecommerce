import { ArrowUpRight, Store } from 'lucide-react';
import Link from 'next/link';
import type { components } from '@/lib/api/schema';
import { CatalogImage } from './catalog-image';
import { storeHref } from './product-display';

type StoreCard = components['schemas']['MarketplaceStoresDto']['items'][number];

export function StoreGrid({
  stores,
  showCategory = true,
}: {
  stores: StoreCard[];
  showCategory?: boolean;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {stores.map(({ slug, name, category, imageUrl }) => (
        <li key={slug} className="min-w-0">
          <Link
            href={storeHref(slug)}
            className="group block h-full overflow-hidden rounded-xl border bg-background focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="relative grid aspect-[4/3] place-items-center overflow-hidden border-b bg-white">
              <CatalogImage
                src={imageUrl}
                fit="contain"
                sizes="(min-width: 1024px) 25vw, 50vw"
                fallback={
                  <Store aria-hidden="true" className="size-9 text-[#78674e]" />
                }
              />
            </div>
            <div className="flex items-start justify-between gap-2 p-3 sm:p-4">
              <div className="min-w-0">
                <h3 className="wrap-break-word text-sm font-semibold group-hover:underline sm:text-base">
                  {name}
                </h3>
                {showCategory && category && (
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {category}
                  </p>
                )}
              </div>
              <ArrowUpRight
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
