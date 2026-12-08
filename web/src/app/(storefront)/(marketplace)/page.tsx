import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import {
  getMarketplaceCategories,
  getMarketplaceProducts,
  getMarketplaceStores,
} from '@/storefront/marketplace';
import { ProductGrid } from '@/storefront/product-grid';
import { StoreGrid } from '@/storefront/store-grid';

export default async function HomePage() {
  const [stores, categories, arrivals] = await Promise.all([
    getMarketplaceStores(4).catch(() => null),
    getMarketplaceCategories().catch(() => null),
    getMarketplaceProducts(4).catch(() => null),
  ]);

  return (
    <>
      <section className="border-b border-[#e8e3da] bg-[#f6f3ec] px-4 py-12 text-center sm:px-6 sm:py-16">
        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
          Shop independent stores
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base text-pretty text-muted-foreground sm:text-lg">
          Discover products from independent sellers and shop their storefronts.
        </p>
        {!!categories?.length && (
          <nav
            aria-label="Shop by category"
            className="mt-6 flex flex-wrap justify-center gap-2"
          >
            {categories.map(({ slug, name }) => (
              <Link
                key={slug}
                href={{ pathname: '/products', query: { category: slug } }}
                className="rounded-full border border-[#ddd5c7] bg-white px-4 py-2 text-sm font-medium hover:border-foreground hover:bg-[#eeebe4]"
              >
                {name}
              </Link>
            ))}
          </nav>
        )}
      </section>

      <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        <section aria-labelledby="featured-stores">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
            <h2
              id="featured-stores"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Featured stores
            </h2>
            <Link
              href="/stores"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
            >
              View all stores{' '}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          {stores?.items.length ? (
            <StoreGrid stores={stores.items} showCategory={false} />
          ) : (
            <p className="rounded-xl border bg-neutral-50 px-5 py-6 text-sm text-muted-foreground">
              {stores
                ? 'No stores are available yet.'
                : 'Stores are temporarily unavailable.'}
            </p>
          )}
        </section>
        {!!arrivals?.items.length && (
          <section aria-labelledby="new-arrivals" className="border-t pt-8">
            <h2
              id="new-arrivals"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              New arrivals
            </h2>
            <ProductGrid products={arrivals.items} headingLevel="h3" />
          </section>
        )}
      </div>
    </>
  );
}
