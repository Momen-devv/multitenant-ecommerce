import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductSearch, SearchLoading } from '@/storefront/product-search';
import {
  getStoreCategories,
  StorefrontCatalog,
} from '@/storefront/storefront-catalog';

export const metadata: Metadata = { title: 'Search this store' };

export default async function StoreSearchPage({
  params,
  searchParams,
}: PageProps<'/stores/[storeSlug]/search'>) {
  const { storeSlug } = await params;
  const [categories, { q }] = await Promise.all([
    getStoreCategories(storeSlug),
    searchParams,
  ]);

  return (
    <StorefrontCatalog
      storeSlug={storeSlug}
      categories={categories}
      title="Search this store"
      query={typeof q === 'string' ? q.trim() : q?.[0]?.trim()}
    >
      <Suspense fallback={<SearchLoading />}>
        <ProductSearch storeSlug={storeSlug} />
      </Suspense>
    </StorefrontCatalog>
  );
}
