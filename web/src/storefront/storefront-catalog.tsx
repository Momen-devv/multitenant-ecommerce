import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { getServerApi } from '@/lib/api/server';
import { cn } from '@/lib/utils';
import { categoryHref, storeCatalogHref } from './product-display';
import { ProductGrid } from './product-grid';
import { ProductPagination } from './product-pagination';
import { SearchForm } from './search-form';
import { StoreCategorySidebar } from './store-category-sidebar';
import { StoreCheckoutSummary } from './store-checkout-summary';
import { StoreLogo } from './store-logo';
import { getStorefront } from './storefront-profile';

type Category = components['schemas']['PublicCategoryResponseDto'];
type SharedCategory = components['schemas']['StorefrontCatalogCategoryDto'];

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

export async function getStoreCatalogCategories(storeSlug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(storeSlug)) notFound();
  const api = await getServerApi();
  const { body } = await api
    .request('/api/v1/stores/{storeSlug}/catalog/categories', 'get', {
      params: { storeSlug },
    })
    .catch(handleMissing);
  if (!body.data) throw new Error('Missing Store catalog categories');
  return body.data.items;
}

function StoreCategoryChips({
  storeSlug,
  categories,
  selected,
  query,
  legacyPage,
}: {
  storeSlug: string;
  categories: SharedCategory[];
  selected?: SharedCategory;
  query?: string;
  legacyPage: boolean;
}) {
  if (!categories.length) return null;

  const ordered = categories
    .filter(({ parentId }) => parentId === null)
    .flatMap((root) => [
      root,
      ...categories.filter(({ parentId }) => parentId === root.id),
    ]);

  return (
    <nav
      aria-label="Store categories"
      className="flex min-w-0 gap-2 overflow-x-auto pb-1"
    >
      {[{ name: 'All products', slug: undefined }, ...ordered].map(
        ({ name, slug }) => {
          const current = !legacyPage && slug === selected?.slug;
          return (
            <Link
              key={slug ?? ''}
              href={storeCatalogHref(storeSlug, {
                catalogCategory: slug,
                q: query,
              })}
              scroll={false}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2',
                current &&
                  'border-foreground bg-foreground text-background hover:bg-foreground',
              )}
            >
              {name}
            </Link>
          );
        },
      )}
    </nav>
  );
}

export async function StorefrontCatalog({
  storeSlug,
  categories,
  selected,
  legacyPage = false,
  title,
  query,
  children,
}: {
  storeSlug: string;
  categories: SharedCategory[];
  selected?: SharedCategory;
  legacyPage?: boolean;
  title?: string;
  query?: string;
  children: ReactNode;
}) {
  const profile = await getStorefront(storeSlug);
  const nestedParents = new Set(
    categories.filter(({ parentId }) => parentId !== null).map(({ id }) => id),
  );
  const useSidebar =
    categories.length > 4 ||
    categories.some(
      ({ parentId }) => parentId !== null && nestedParents.has(parentId),
    );
  const categoryNav = { storeSlug, categories, selected, query, legacyPage };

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
      <div className="mt-6 flex flex-col gap-3 md:flex-row-reverse md:items-start md:justify-between">
        <div className="w-full md:max-w-sm md:shrink-0">
          <SearchForm
            query={query}
            storeSlug={storeSlug}
            storeName={profile.name}
            catalogCategory={selected}
          />
        </div>
        {!useSidebar && <StoreCategoryChips {...categoryNav} />}
      </div>
      <div
        className={cn(
          'mt-5',
          useSidebar &&
            'grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-6',
        )}
      >
        {useSidebar && <StoreCategorySidebar {...categoryNav} />}
        <div className="min-w-0">
          {useSidebar && selected && (
            <h2 className="mb-4 text-xl font-semibold tracking-tight">
              {selected.name}
            </h2>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

export async function CatalogProducts({
  storeSlug,
  category,
  catalogCategory,
  cursor,
}: {
  storeSlug: string;
  category?: Category;
  catalogCategory?: string;
  cursor?: string;
}) {
  const api = await getServerApi();
  const legacyPath = category
    ? categoryHref(storeSlug, category.slug)
    : undefined;
  const pageHref = (cursor?: string) =>
    legacyPath
      ? { pathname: legacyPath, query: cursor ? { cursor } : {} }
      : storeCatalogHref(storeSlug, { catalogCategory, cursor });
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
          query: { ...query, catalogCategory },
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
        <ProductPagination label="Catalog pages" first={pageHref()} />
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
            : category || catalogCategory
              ? 'This category has no products to show.'
              : 'This store has no published products yet.'}
        </p>
      )}
      <ProductPagination
        label="Catalog pages"
        first={cursor ? pageHref() : undefined}
        next={
          pageInfo.hasNextPage && pageInfo.nextCursor
            ? pageHref(pageInfo.nextCursor)
            : undefined
        }
      />
    </>
  );
}
