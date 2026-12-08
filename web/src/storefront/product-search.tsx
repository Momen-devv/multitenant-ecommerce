'use client';

import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { storeSearchHref } from './product-display';
import { ProductGrid } from './product-grid';
import { ProductPagination } from './product-pagination';
import { Button } from './ui/button';

const MAX_SEARCH_LENGTH = 200;

type SearchResponse = components['schemas']['PublicProductSearchResponseDto'];
type SearchState =
  | { status: 'loading' }
  | { status: 'success'; page: SearchResponse }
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

export function ProductSearch({ storeSlug }: { storeSlug?: string }) {
  const params = useSearchParams();
  const query = (params.get('q') ?? '').trim();
  const requestedOffset = params.get('offset') ?? '';
  const offset =
    /^\d+$/.test(requestedOffset) &&
    Number.isSafeInteger(Number(requestedOffset))
      ? Number(requestedOffset)
      : 0;

  let results;
  if (!query) {
    results = <p>Enter a product name or keyword to start searching.</p>;
  } else if (Array.from(query).length > MAX_SEARCH_LENGTH) {
    results = <p>Use {MAX_SEARCH_LENGTH} characters or fewer to search.</p>;
  } else {
    results = (
      <SearchResults
        key={`${storeSlug ?? ''}:${offset}:${query}`}
        query={query}
        offset={offset}
        storeSlug={storeSlug}
      />
    );
  }

  return (
    <>
      {!storeSlug && (
        <h1 className="mb-6 break-words text-2xl font-bold tracking-tight sm:text-3xl">
          {query ? <>Results for “{query}”</> : 'Search products'}
        </h1>
      )}
      <div className="text-muted-foreground">{results}</div>
    </>
  );
}

function SearchResults({
  query,
  offset,
  storeSlug,
}: {
  query: string;
  offset: number;
  storeSlug?: string;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<SearchState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function search() {
      try {
        const options = {
          query: { q: query, offset },
          signal: controller.signal,
        };
        const { body } = storeSlug
          ? await api.request(
              '/api/v1/stores/{storeSlug}/search/products',
              'get',
              {
                ...options,
                params: { storeSlug },
              },
            )
          : await api.request(
              '/api/v1/marketplace/products/search',
              'get',
              options,
            );
        if (!body.data) throw new Error('Missing search results');
        if (!controller.signal.aborted)
          setState({ status: 'success', page: body.data });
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
  }, [attempt, offset, query, storeSlug]);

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
  const pathname = storeSlug ? storeSearchHref(storeSlug) : '/search';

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
        first={offset > 0 ? { pathname, query: { q: query } } : undefined}
        next={
          nextOffset === null
            ? undefined
            : { pathname, query: { q: query, offset: nextOffset } }
        }
      />
    </>
  );
}
