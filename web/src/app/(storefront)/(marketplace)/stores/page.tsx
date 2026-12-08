import type { Metadata } from 'next';
import {
  getMarketplaceStores,
  marketplaceOffset,
} from '@/storefront/marketplace';
import { ProductPagination } from '@/storefront/product-pagination';
import { StoreGrid } from '@/storefront/store-grid';

export const metadata: Metadata = { title: 'Browse stores' };

export default async function StoresPage({
  searchParams,
}: PageProps<'/stores'>) {
  const offset = marketplaceOffset((await searchParams).offset);
  const stores = await getMarketplaceStores(20, offset).catch(() => null);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
        Browse stores
      </h1>
      {stores?.items.length ? (
        <StoreGrid stores={stores.items} />
      ) : (
        <p className="text-muted-foreground">
          {stores
            ? offset
              ? 'No stores on this page.'
              : 'No stores are available yet.'
            : 'Stores are temporarily unavailable. Please try again.'}
        </p>
      )}
      <ProductPagination
        label="Store directory pages"
        first={offset ? '/stores' : undefined}
        next={
          stores?.nextOffset != null
            ? { pathname: '/stores', query: { offset: stores.nextOffset } }
            : undefined
        }
      />
    </div>
  );
}
