import type { Metadata } from 'next';
import Link from 'next/link';
import {
  getSharedCatalog,
  getMarketplaceProducts,
  marketplaceOffset,
} from '@/storefront/marketplace';
import { MarketplaceFilters } from '@/storefront/marketplace-filters';
import { ProductGrid } from '@/storefront/product-grid';
import { ProductPagination } from '@/storefront/product-pagination';

export const metadata: Metadata = { title: 'Browse products' };

export default async function ProductsPage({
  searchParams,
}: PageProps<'/products'>) {
  const params = await searchParams;
  const offset = marketplaceOffset(params.offset);
  const category =
    typeof params.category === 'string' &&
    params.category.length <= 200 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(params.category)
      ? params.category
      : undefined;
  const values =
    typeof params.values === 'string' &&
    params.values.length <= 242 &&
    /^[a-z0-9-]{1,80}(,[a-z0-9-]{1,80}){0,2}$/.test(params.values)
      ? params.values
      : undefined;
  const [products, catalog] = await Promise.all([
    getMarketplaceProducts(20, offset, category, values).catch(() => null),
    getSharedCatalog().catch(() => null),
  ]);
  const name = catalog?.categories.find(({ slug }) => slug === category)?.name;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      {(category || values) && (
        <Link href="/products" className="mb-3 inline-block text-sm underline">
          Clear filters
        </Link>
      )}
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
        {name ?? 'Browse products'}
      </h1>
      {catalog && (
        <MarketplaceFilters
          key={`${category ?? ''}/${values ?? ''}`}
          catalog={catalog}
          initialCategory={category}
          initialValues={values?.split(',') ?? []}
        />
      )}
      {products?.items.length ? (
        <ProductGrid products={products.items} />
      ) : (
        <p className="text-muted-foreground">
          {products
            ? 'No products found.'
            : 'Products are temporarily unavailable. Please try again.'}
        </p>
      )}
      <ProductPagination
        label="Product pages"
        first={
          offset
            ? { pathname: '/products', query: { category, values } }
            : undefined
        }
        next={
          products?.nextOffset != null
            ? {
                pathname: '/products',
                query: { category, values, offset: products.nextOffset },
              }
            : undefined
        }
      />
    </div>
  );
}
