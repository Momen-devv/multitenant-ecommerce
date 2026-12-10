'use client';

import { Slider } from '@base-ui/react/slider';
import { SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import type { components, operations } from '@/lib/api/schema';
import { MarketplaceCategoryPicker } from './marketplace-category-picker';
import {
  isPatternOption,
  withoutPatternValues,
} from './marketplace-option-filters';
import { formatPrice } from './product-display';
import { Button } from './ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';

type SearchQuery = NonNullable<
  operations['PublicProductSearchController_marketplace_v1']['parameters']['query']
>;
type Filters = components['schemas']['MarketplaceSearchFiltersDto'];
export type MarketplaceSearchFilters = Pick<
  SearchQuery,
  'category' | 'values' | 'minPrice' | 'maxPrice' | 'inStock' | 'sort'
>;

const sortLabels = {
  relevance: 'Relevance',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
} as const;
const maxPrice = 2147483647;
const maxValues = 24;
const swatches: Record<string, string> = {
  beige: '#e5d6bc',
  black: '#202020',
  blue: '#3267ba',
  bronze: '#a56b43',
  brown: '#73472d',
  clear: 'transparent',
  gold: '#c69d45',
  gray: '#808080',
  green: '#3d7a45',
  multicolor: 'conic-gradient(#df6464, #ecc467, #67a470, #6497db, #df6464)',
  navy: '#192d52',
  orange: '#e67a34',
  pink: '#e78bb1',
  purple: '#8253a4',
  red: '#c64242',
  rose: '#c88089',
  silver: '#b2b5bc',
  white: '#fff',
  yellow: '#eed154',
};

export function readMarketplaceSearchFilters(
  params: Pick<URLSearchParams, 'get'>,
): MarketplaceSearchFilters {
  function price(key: 'minPrice' | 'maxPrice') {
    const value = params.get(key);
    if (value && /^\d{1,10}$/.test(value) && Number(value) <= maxPrice)
      return Number(value);
  }
  const sort = params.get('sort');
  const category = params.get('category') ?? '';
  const values = params.get('values') ?? '';
  return {
    category:
      category.length <= 200 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)
        ? category
        : undefined,
    values: /^[a-z0-9-]{1,80}(,[a-z0-9-]{1,80}){0,23}$/.test(values)
      ? values
      : undefined,
    minPrice: price('minPrice'),
    maxPrice: price('maxPrice'),
    inStock: params.get('inStock') === 'true' ? 'true' : undefined,
    sort: sort === 'price-asc' || sort === 'price-desc' ? sort : undefined,
  };
}

export function marketplaceSearchHref(
  query: string,
  filters: MarketplaceSearchFilters,
  offset = 0,
) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  if (offset > 0) params.set('offset', String(offset));
  return params.size ? `/search?${params}` : '/search';
}

function FilterForm({
  facets,
  selected,
  onApply,
}: {
  facets: Filters;
  selected: MarketplaceSearchFilters;
  onApply: (filters: MarketplaceSearchFilters) => void;
}) {
  const [category, setCategory] = useState(selected.category ?? '');
  const [values, setValues] = useState(() =>
    withoutPatternValues(selected.values?.split(',') ?? [], facets.options),
  );
  const categoryChanged = category !== (selected.category ?? '');
  const highestPrice = Math.max(
    1000,
    facets.highestPrice ?? 0,
    (selected.minPrice ?? 0) + 1,
    (selected.maxPrice ?? 0) + 1,
  );
  const priceCeiling = Math.min(
    maxPrice,
    Math.ceil(highestPrice / 1000) * 1000,
  );
  const [priceRange, setPriceRange] = useState(() => [
    selected.minPrice ?? 0,
    selected.maxPrice ?? priceCeiling,
  ]);
  const showPrice =
    facets.highestPrice != null ||
    selected.minPrice !== undefined ||
    selected.maxPrice !== undefined;
  const priority = (name: string) =>
    /\bsize\b/i.test(name) ? 0 : /\bcolou?r\b/i.test(name) ? 1 : 2;
  const options = facets.options
    .filter((option) => !categoryChanged && !isPatternOption(option))
    .sort(
      (a, b) =>
        priority(a.name) - priority(b.name) || a.name.localeCompare(b.name),
    );
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const [min, max] = priceRange;
    onApply({
      category: category || undefined,
      minPrice: min > 0 ? min : undefined,
      maxPrice: max < priceCeiling ? max : undefined,
      inStock: data.has('inStock') ? 'true' : undefined,
      values: categoryChanged ? undefined : values.join(',') || undefined,
      sort: selected.sort,
    });
  }

  return (
    <form onSubmit={apply} className="space-y-5">
      {facets.categories.length > 0 && (
        <MarketplaceCategoryPicker
          categories={facets.categories}
          value={category}
          onChange={setCategory}
        />
      )}
      {categoryChanged && category && (
        <p className="text-xs text-muted-foreground">
          Apply filters to see options for this category.
        </p>
      )}
      {showPrice && (
        <fieldset className="border-t border-border pt-4">
          <legend className="sr-only">Price in US dollars</legend>
          <p aria-hidden="true" className="text-sm font-medium">
            Price{' '}
            <span className="font-normal text-muted-foreground">(USD)</span>
          </p>
          <Slider.Root
            min={0}
            max={priceCeiling}
            value={priceRange}
            onValueChange={setPriceRange}
            largeStep={Math.ceil(priceCeiling / 10000) * 100}
            thumbAlignment="edge"
            thumbCollisionBehavior="none"
          >
            <Slider.Control className="relative flex h-11 w-full touch-pan-y items-center">
              <Slider.Track className="h-1.5 w-full rounded-full bg-input">
                <Slider.Indicator className="rounded-full bg-foreground" />
              </Slider.Track>
              {(['Minimum price', 'Maximum price'] as const).map(
                (label, index) => (
                  <Slider.Thumb
                    key={label}
                    index={index}
                    getAriaLabel={() => label}
                    getAriaValueText={(_, value) => formatPrice(value, 'USD')}
                    className="size-6 cursor-grab rounded-full border-2 border-foreground bg-background shadow-xs has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 active:cursor-grabbing"
                  />
                ),
              )}
            </Slider.Control>
          </Slider.Root>
          <div
            aria-hidden="true"
            className="flex justify-between gap-2 text-xs tabular-nums"
          >
            <span>{formatPrice(priceRange[0], 'USD')}</span>
            <span>{formatPrice(priceRange[1], 'USD')}</span>
          </div>
        </fieldset>
      )}
      <fieldset className="border-t border-border pt-4">
        <legend className="sr-only">Availability</legend>
        <p aria-hidden="true" className="mb-2 text-sm font-medium">
          Availability
        </p>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="inStock"
            className="size-4 accent-foreground"
            defaultChecked={selected.inStock === 'true'}
          />
          In stock only
        </label>
      </fieldset>
      {options.map((option) => (
        <fieldset key={option.id} className="border-t border-border pt-4">
          <legend className="sr-only">{option.name}</legend>
          <p aria-hidden="true" className="mb-2 text-sm font-medium">
            {option.name}
          </p>
          <div className="max-h-52 space-y-2 overflow-y-auto px-0.5">
            {option.values.map(({ id, name }) => {
              const checked = values.includes(id);
              const swatch =
                priority(option.name) === 1
                  ? swatches[name.toLowerCase()]
                  : undefined;
              return (
                <label key={id} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-foreground"
                    checked={checked}
                    disabled={!checked && values.length >= maxValues}
                    onChange={({ target }) =>
                      setValues((current) =>
                        target.checked
                          ? [...current, id]
                          : current.filter((value) => value !== id),
                      )
                    }
                  />
                  {swatch && (
                    <span
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 rounded-full border border-black/20"
                      style={{ background: swatch }}
                    />
                  )}
                  <span className="min-w-0 flex-1 wrap-break-word">{name}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      {values.length >= maxValues && (
        <p className="text-xs text-muted-foreground">
          Up to {maxValues} option values can be selected.
        </p>
      )}
      <Button type="submit" className="w-full">
        Apply filters
      </Button>
    </form>
  );
}

export function MarketplaceSearchLayout({
  query,
  selected,
  facets,
  total,
  elapsedMs,
  children,
}: {
  query: string;
  selected: MarketplaceSearchFilters;
  facets: Filters;
  total: number;
  elapsedMs: number;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const values = selected.values?.split(',') ?? [];
  const chips = values.map((id) => ({
    key: id,
    label:
      facets.options
        .flatMap(({ values }) => values)
        .find((value) => value.id === id)?.name ?? 'Catalog option',
    filters: {
      ...selected,
      values: values.filter((value) => value !== id).join(','),
    },
  }));
  if (selected.category)
    chips.unshift({
      key: 'category',
      label:
        facets.categories.find(({ slug }) => slug === selected.category)
          ?.name ?? 'Category',
      filters: {
        ...selected,
        category: undefined,
        values: '',
      },
    });
  if (selected.minPrice !== undefined || selected.maxPrice !== undefined) {
    const min =
      selected.minPrice === undefined
        ? undefined
        : formatPrice(selected.minPrice, 'USD');
    const max =
      selected.maxPrice === undefined
        ? undefined
        : formatPrice(selected.maxPrice, 'USD');
    chips.push({
      key: 'price',
      label:
        min && max ? `${min}–${max}` : min ? `${min} and up` : `Up to ${max}`,
      filters: {
        ...selected,
        minPrice: undefined,
        maxPrice: undefined,
        values: selected.values ?? '',
      },
    });
  }
  if (selected.inStock)
    chips.push({
      key: 'stock',
      label: 'In stock only',
      filters: {
        ...selected,
        inStock: undefined,
        values: selected.values ?? '',
      },
    });

  function navigate(filters: MarketplaceSearchFilters) {
    setOpen(false);
    router.push(marketplaceSearchHref(query, filters));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
      <aside
        aria-label="Search filters"
        className="hidden self-start rounded-xl border border-border p-4 text-foreground lg:block"
      >
        <h2 className="mb-4 text-base font-semibold">Filters</h2>
        <FilterForm facets={facets} selected={selected} onApply={navigate} />
      </aside>
      <section aria-label="Search results" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <p role="status" className="text-sm">
            {total.toLocaleString()} {total === 1 ? 'result' : 'results'} found
            in {elapsedMs.toLocaleString()} ms
          </p>
          <div className="flex flex-wrap items-center gap-3 text-foreground">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={<Button variant="outline" className="lg:hidden" />}
              >
                <SlidersHorizontal aria-hidden="true" /> Filters
                {chips.length ? ` (${chips.length})` : ''}
              </SheetTrigger>
              <SheetContent className="max-w-sm gap-0 data-[side=right]:w-full">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="overflow-y-auto px-4 pb-5">
                  <FilterForm
                    facets={facets}
                    selected={selected}
                    onApply={navigate}
                  />
                </div>
              </SheetContent>
            </Sheet>
            <label className="flex items-center gap-2 text-sm">
              Sort by
              <select
                className="rounded-md border border-input bg-background px-2 py-2"
                value={selected.sort ?? 'relevance'}
                onChange={({ target }) => {
                  const sort = target.value;
                  navigate({
                    ...selected,
                    sort:
                      sort === 'price-asc' || sort === 'price-desc'
                        ? sort
                        : undefined,
                  });
                }}
              >
                {Object.entries(sortLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {chips.length > 0 && (
          <ul
            aria-label="Applied filters"
            className="mt-4 flex flex-wrap items-center gap-2 text-sm"
          >
            {chips.map(({ key, label, filters }) => (
              <li key={key}>
                <Link
                  aria-label={`Remove ${label} filter`}
                  href={marketplaceSearchHref(query, filters)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-foreground hover:bg-muted"
                >
                  {label} <X aria-hidden="true" className="size-3.5" />
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={marketplaceSearchHref(query, { sort: selected.sort })}
                className="px-1 text-foreground underline underline-offset-2"
              >
                Clear all
              </Link>
            </li>
          </ul>
        )}
        {children}
      </section>
    </div>
  );
}
