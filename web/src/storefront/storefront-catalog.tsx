import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { getServerApi } from '@/lib/api/server';
import { cn } from '@/lib/utils';
import { categoryHref, storeHref } from './product-display';
import { ProductGrid } from './product-grid';
import { ProductPagination } from './product-pagination';
import { SearchForm } from './search-form';
import { StoreCheckoutSummary } from './store-checkout-summary';
import { StoreLogo } from './store-logo';
import { getStorefront } from './storefront-profile';

type Category = components['schemas']['PublicCategoryResponseDto'];

function handleMissing(error: unknown): never {
  if (error instanceof ApiError && error.status === 404) notFound();
  throw error;
}

export async function getStoreCategories(storeSlug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(storeSlug)) notFound();
  const api = await getServerApi();
  const { body } = await api
    .request('/api/v1/stores/{storeSlug}/categories', 'get', {
      params: { storeSlug },
    })
    .catch(handleMissing);
  if (!body.data) throw new Error('Missing Store categories');
  return body.data.items;
}

export async function StorefrontCatalog({
  storeSlug,
  categories,
  activePage,
  title,
  query,
  children,
}: {
  storeSlug: string;
  categories: Category[];
  activePage?: 'catalog' | Category;
  title?: string;
  query?: string;
  children: ReactNode;
}) {
  const profile = await getStorefront(storeSlug);
  const store = storeHref(storeSlug);
  const tabs = [
    { name: 'All products', href: store, current: activePage === 'catalog' },
    ...categories.map(({ name, slug }) => ({
      name,
      href: categoryHref(storeSlug, slug),
      current: typeof activePage === 'object' && activePage.slug === slug,
    })),
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {title ? (
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      ) : (
        <div className="rounded-2xl border bg-muted/35 p-4 sm:p-6">
          <div className="flex items-center gap-4">
            <StoreLogo name={profile.name} logo={profile.logo} size={64} />
            <div className="min-w-0">
              <h1 className="break-words text-3xl font-bold tracking-tight">
                {profile.name}
              </h1>
              {profile.description && (
                <p className="mt-1 max-w-2xl whitespace-pre-wrap break-words text-sm text-muted-foreground sm:text-base">
                  {profile.description}
                </p>
              )}
            </div>
          </div>
          <div className="mt-4">
            <StoreCheckoutSummary checkout={profile.checkout} />
          </div>
        </div>
      )}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <nav aria-label="Store categories" className="flex flex-wrap gap-2">
          {tabs.map(({ name, href, current }) => (
            <Link
              key={href}
              href={href}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'flex min-h-11 items-center rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent',
                current &&
                  'border-foreground bg-foreground text-background hover:bg-foreground',
              )}
            >
              {name}
            </Link>
          ))}
        </nav>
        <div className="w-full md:max-w-sm md:shrink-0">
          <SearchForm
            query={query}
            storeSlug={storeSlug}
            storeName={profile.name}
          />
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </div>
  );
}

export async function CatalogProducts({
  storeSlug,
  category,
  cursor,
}: {
  storeSlug: string;
  category?: Category;
  cursor?: string;
}) {
  const api = await getServerApi();
  const path = category
    ? categoryHref(storeSlug, category.slug)
    : storeHref(storeSlug);
  const query = { cursor };
  const result = await (
    category
      ? api.request(
          '/api/v1/stores/{storeSlug}/categories/{categorySlug}/products',
          'get',
          {
            params: { storeSlug, categorySlug: category.slug },
            query,
          },
        )
      : api.request('/api/v1/stores/{storeSlug}/products', 'get', {
          params: { storeSlug },
          query,
        })
  ).catch((error: unknown) => {
    if (
      error instanceof ApiError &&
      error.kind === 'validation' &&
      cursor !== undefined
    ) {
      return null;
    }
    return handleMissing(error);
  });

  if (!result) {
    return (
      <>
        <p role="alert" className="mt-8 text-muted-foreground">
          This product page link is invalid or has expired.
        </p>
        <ProductPagination label="Catalog pages" first={path} />
      </>
    );
  }

  const page = result.body.data;
  if (!page) throw new Error('Missing catalog products');
  const { items, pageInfo } = page;

  return (
    <>
      {items.length > 0 ? (
        <ProductGrid
          products={items.map((product) => ({ ...product, storeSlug }))}
        />
      ) : (
        <p className="mt-8 text-muted-foreground">
          {cursor
            ? 'No products on this page.'
            : category
              ? 'This category has no products to show.'
              : 'This store has no published products yet.'}
        </p>
      )}
      <ProductPagination
        label="Catalog pages"
        first={cursor ? path : undefined}
        next={
          pageInfo.hasNextPage && pageInfo.nextCursor
            ? { pathname: path, query: { cursor: pageInfo.nextCursor } }
            : undefined
        }
      />
    </>
  );
}
