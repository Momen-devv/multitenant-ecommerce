import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import {
  getMarketplaceProducts,
  getMarketplaceStores,
} from '@/storefront/marketplace';
import { ProductGrid } from '@/storefront/product-grid';
import { StoreGrid } from '@/storefront/store-grid';
import { Button } from '@/storefront/ui/button';

export default async function HomePage() {
  const [stores, arrivals] = await Promise.all([
    getMarketplaceStores(4, 0, 'featured').catch(() => null),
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
        <Button asChild size="lg" className="mt-6">
          <Link href="/products">
            Browse products <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-10 px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
        {!!arrivals?.items.length && (
          <section aria-labelledby="new-arrivals">
            <h2
              id="new-arrivals"
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              New arrivals
            </h2>
            <ProductGrid products={arrivals.items} headingLevel="h3" />
          </section>
        )}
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
        <section
          aria-labelledby="sell-on-marketplace"
          className="flex flex-col items-start gap-4 rounded-2xl border bg-[#f6f3ec] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7"
        >
          <div>
            <h2
              id="sell-on-marketplace"
              className="text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Sell on the marketplace
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Create a storefront and reach shoppers browsing the marketplace.
            </p>
          </div>
          <Button asChild size="lg" variant="outline" className="shrink-0">
            <Link href="/manage">Open a store</Link>
          </Button>
        </section>
      </div>
    </>
  );
}
