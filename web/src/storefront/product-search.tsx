'use client';

import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import {
  MarketplaceSearchLayout,
  marketplaceSearchHref,
  readMarketplaceSearchFilters,
} from './marketplace-search-filters';
import { storeCatalogHref } from './product-display';
import { ProductGrid } from './product-grid';
import { ProductPagination } from './product-pagination';
import { Button } from './ui/button';

const MAX_SEARCH_LENGTH = 200;

type SearchResponse =
  | components['schemas']['PublicProductSearchResponseDto']
  | components['schemas']['MarketplaceProductSearchResponseDto'];
type SearchState =
  | { status: 'loading' }
  | { status: 'success'; page: SearchResponse; elapsedMs: number }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

export function SearchLoading() {
  return (
    <p
      role="status"
      className="flex items-center gap-2 text-sm text-muted-foreground"
    >
      <LoaderCircle
        aria-hidden="true"
        className="size-4 motion-safe:animate-spin"
      />
      Searching products…
    </p>
  );
}

export function ProductSearch({
  storeSlug,
  catalogCategory,
}: {
  storeSlug?: string;
  catalogCategory?: string;
}) {
  const params = useSearchParams();
  const query = (params.get('q') ?? '').trim();
  const requestedOffset = params.get('offset') ?? '';
  const filterParams = storeSlug ? '' : params.toString();
  const offset =
    /^\d+$/.test(requestedOffset) &&
    Number.isSafeInteger(Number(requestedOffset))
      ? Number(requestedOffset)
      : 0;

  let results;
  if (storeSlug && !query) {
    results = <p>Enter a product name or keyword to start searching.</p>;
  } else if (Array.from(query).length > MAX_SEARCH_LENGTH) {
    results = <p>Use {MAX_SEARCH_LENGTH} characters or fewer to search.</p>;
  } else {
    results = (
      <SearchResults
        key={JSON.stringify([
          storeSlug,
          catalogCategory,
          offset,
          query,
          filterParams,
        ])}
        query={query}
        offset={offset}
        storeSlug={storeSlug}
        catalogCategory={catalogCategory}
        filterParams={filterParams}
      />
    );
  }

  return (
    <>
      {!storeSlug && <h1 className="sr-only">Search products</h1>}
      <div className="text-muted-foreground">{results}</div>
    </>
  );
}

function SearchResults({
  query,
  offset,
  storeSlug,
  catalogCategory,
  filterParams,
}: {
  query: string;
  offset: number;
  storeSlug?: string;
  catalogCategory?: string;
  filterParams: string;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<SearchState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function search() {
      const startedAt = performance.now();
      try {
        const { signal } = controller;
        const { body } = storeSlug
          ? await api.request(
              '/api/v1/stores/{storeSlug}/search/products',
              'get',
              {
                signal,
                params: { storeSlug },
                query: { q: query, offset, catalogCategory },
              },
            )
          : await api.request('/api/v1/marketplace/products/search', 'get', {
              signal,
              query: {
                q: query || undefined,
                offset,
                ...readMarketplaceSearchFilters(
                  new URLSearchParams(filterParams),
                ),
              },
            });
        if (!body.data) throw new Error('Missing search results');
        if (!controller.signal.aborted)
          setState({
            status: 'success',
            page: body.data,
            elapsedMs: Math.round(performance.now() - startedAt),
          });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (storeSlug && error instanceof ApiError && error.status === 404) {
          setState({ status: 'not-found' });
          return;
        }
        const message =
          error instanceof ApiError && error.kind === 'validation'
            ? error.message
            : 'Search is temporarily unavailable. Please try again.';
        setState({ status: 'error', message });
      }
    }

    void search();
    return () => controller.abort();
  }, [attempt, catalogCategory, filterParams, offset, query, storeSlug]);

  if (state.status === 'loading') return <SearchLoading />;

  if (state.status === 'not-found') {
    return (
      <div className="space-y-3">
        <p role="alert">This store is no longer available.</p>
        <Link href="/" className="underline">
          Back to the marketplace
        </Link>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="space-y-3">
        <p role="alert">{state.message}</p>
        <Button
          variant="outline"
          onClick={() => {
            setState({ status: 'loading' });
            setAttempt((previous) => previous + 1);
          }}
        >
          Retry search
        </Button>
      </div>
    );
  }

  const { items, nextOffset } = state.page;
  if ('filters' in state.page) {
    const selected = readMarketplaceSearchFilters(
      new URLSearchParams(filterParams),
    );
    const filtered = Boolean(
      selected.category ||
      selected.values ||
      selected.inStock ||
      selected.minPrice !== undefined ||
      selected.maxPrice !== undefined,
    );
    return (
      <MarketplaceSearchLayout
        query={query}
        selected={selected}
        facets={state.page.filters}
        total={state.page.total}
        elapsedMs={state.elapsedMs}
      >
        {items.length > 0 ? (
          <ProductGrid
            products={items}
            className="lg:grid-cols-3 xl:grid-cols-4"
          />
        ) : (
          <p className="mt-6 text-sm">
            {offset > 0 && state.page.total > 0
              ? 'No products on this page.'
              : filtered
                ? 'No products match these filters. Try removing a filter.'
                : query
                  ? 'No products found. Try a different search term.'
                  : 'No products are available yet.'}
          </p>
        )}
        <ProductPagination
          label="Search pages"
          first={
            offset > 0 ? marketplaceSearchHref(query, selected) : undefined
          }
          next={
            nextOffset === null
              ? undefined
              : marketplaceSearchHref(query, selected, nextOffset)
          }
        />
      </MarketplaceSearchLayout>
    );
  }
  const pageHref = (offset?: number) =>
    storeSlug
      ? storeCatalogHref(storeSlug, { q: query, catalogCategory, offset })
      : {
          pathname: '/search',
          query: { q: query, ...(offset !== undefined && { offset }) },
        };

  return (
    <>
      <p
        role="status"
        className={items.length > 0 && !storeSlug ? 'sr-only' : 'text-sm'}
      >
        {items.length > 0
          ? storeSlug
            ? `Results for “${query}”`
            : `${items.length} ${items.length === 1 ? 'product' : 'products'} on this page.`
          : nextOffset !== null || offset > 0
            ? `No products on this page for “${query}”.`
            : `No products found for “${query}”. Try a different search term.`}
      </p>
      {items.length > 0 && <ProductGrid products={items} />}
      <ProductPagination
        label="Search pages"
        first={offset > 0 ? pageHref() : undefined}
        next={nextOffset === null ? undefined : pageHref(nextOffset)}
      />
    </>
  );
}
