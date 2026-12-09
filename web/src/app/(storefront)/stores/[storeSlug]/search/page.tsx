import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ProductSearch, SearchLoading } from '@/storefront/product-search';
import {
  getStoreCatalogCategories,
  StorefrontCatalog,
} from '@/storefront/storefront-catalog';

export const metadata: Metadata = { title: 'Search this store' };

export default async function StoreSearchPage({
  params,
  searchParams,
}: PageProps<'/stores/[storeSlug]/search'>) {
  const { storeSlug } = await params;
  const [categories, { q, catalogCategory }] = await Promise.all([
    getStoreCatalogCategories(storeSlug),
    searchParams,
  ]);
  const slug = Array.isArray(catalogCategory)
    ? catalogCategory[0]
    : catalogCategory;
  const selected = categories.find((category) => category.slug === slug);
  if (slug && !selected) notFound();

  return (
    <StorefrontCatalog
      storeSlug={storeSlug}
      categories={categories}
      selected={selected}
      title="Search this store"
      query={(Array.isArray(q) ? q[0] : q)?.trim() ?? ''}
    >
      <Suspense fallback={<SearchLoading />}>
        <ProductSearch storeSlug={storeSlug} catalogCategory={selected?.slug} />
      </Suspense>
    </StorefrontCatalog>
  );
}
