import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductSearch, SearchLoading } from '@/storefront/product-search';

export const metadata: Metadata = { title: 'Search results' };

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <Suspense fallback={<SearchLoading />}>
        <ProductSearch />
      </Suspense>
    </div>
  );
}
