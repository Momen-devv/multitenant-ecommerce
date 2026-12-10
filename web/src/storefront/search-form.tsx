'use client';

import Form from 'next/form';
import { Search } from 'lucide-react';
import { storeSearchHref } from './product-display';
import { Button } from './ui/button';

// Adapted from the Epic Design Labs starter search page.
export function SearchForm({
  query = '',
  storeSlug,
  storeName,
  catalogCategory,
  compact = false,
  autoFocus = false,
  onSearch,
}: {
  query?: string;
  storeSlug?: string;
  storeName?: string;
  catalogCategory?: { name: string; slug: string };
  compact?: boolean;
  autoFocus?: boolean;
  onSearch?: () => void;
}) {
  const label = catalogCategory
    ? `Search in ${catalogCategory.name}`
    : storeSlug
      ? storeName
        ? `Search ${storeName}`
        : 'Search this store'
      : 'Search all products';

  return (
    <Form
      action={storeSlug ? storeSearchHref(storeSlug) : '/search'}
      role="search"
      aria-label={label}
      className="flex gap-2"
      onSubmit={(event) => {
        const input = event.currentTarget.elements.namedItem('q');
        if (input instanceof HTMLInputElement) input.value = input.value.trim();
        if (
          storeSlug &&
          compact &&
          (!(input instanceof HTMLInputElement) || !input.value)
        ) {
          event.preventDefault();
          return;
        }
        onSearch?.();
      }}
    >
      {catalogCategory && (
        <input
          type="hidden"
          name="catalogCategory"
          value={catalogCategory.slug}
        />
      )}
      <div className="relative min-w-0 flex-1">
        {compact ? (
          <button
            type="submit"
            aria-label="Submit product search"
            className="absolute inset-y-0 left-0 grid w-10 place-items-center rounded-l-md text-muted-foreground hover:text-foreground"
          >
            <Search aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        )}
        <input
          key={query}
          type="search"
          name="q"
          autoFocus={autoFocus}
          aria-label={label}
          placeholder={`${label}…`}
          defaultValue={query}
          className="h-11 w-full rounded-md border border-input bg-background pr-3 pl-10 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      {!compact && (
        <Button type="submit" className="h-11 sm:px-6">
          Search
        </Button>
      )}
    </Form>
  );
}
