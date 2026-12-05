import type { Metadata } from 'next';
import Link from 'next/link';
import {
  getMarketplaceCategories,
  getMarketplaceProducts,
  marketplaceOffset,
} from '@/storefront/marketplace';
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
  const [products, categories] = await Promise.all([
    getMarketplaceProducts(20, offset, category).catch(() => null),
    getMarketplaceCategories().catch(() => null),
  ]);
  const name =
    categories?.find(({ slug }) => slug === category)?.name ??
    category?.replaceAll('-', ' ');

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      {category && (
        <Link href="/products" className="mb-3 inline-block text-sm underline">
          All products
        </Link>
      )}
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
        {name ?? 'Browse products'}
      </h1>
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
          offset ? { pathname: '/products', query: { category } } : undefined
        }
        next={
          products?.nextOffset != null
            ? {
                pathname: '/products',
                query: { category, offset: products.nextOffset },
              }
            : undefined
        }
      />
    </div>
  );
}
