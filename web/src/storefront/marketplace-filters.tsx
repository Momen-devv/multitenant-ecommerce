'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { catalogCategoryPath, type SharedCatalog } from '@/lib/shared-catalog';
import { Button } from './ui/button';

export function MarketplaceFilters({
  catalog,
  initialCategory = '',
  initialValues,
}: {
  catalog: SharedCatalog;
  initialCategory?: string;
  initialValues: string[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState(initialCategory);
  const [values, setValues] = useState(initialValues);
  const categoriesById = new Map(
    catalog.categories.map((entry) => [entry.id, entry]),
  );
  const optionIds = new Set<string>();
  for (const entry of catalog.categories) {
    let current = category ? entry : undefined;
    while (current && current.slug !== category) {
      current = current.parentId
        ? categoriesById.get(current.parentId)
        : undefined;
    }
    if (!category || current) {
      for (const id of entry.optionIds) optionIds.add(id);
    }
  }
  const options = catalog.options.filter(({ id }) => optionIds.has(id));
  const categories = catalog.categories
    .map((entry) => ({
      ...entry,
      path: catalogCategoryPath(entry, catalog.categories),
    }))
    .sort((a, b) => a.path.localeCompare(b.path));

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new URLSearchParams();
    if (category) query.set('category', category);
    if (values.length) query.set('values', values.join(','));
    router.push(query.size ? `/products?${query}` : '/products');
  }

  return (
    <form
      onSubmit={apply}
      className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-border p-4"
    >
      <label className="grid min-w-0 grow gap-1 text-sm font-medium">
        Category
        <select
          className="w-full rounded-lg border border-border bg-background p-2"
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setValues([]);
          }}
        >
          <option value="">All categories</option>
          {categories.map(({ slug, path }) => (
            <option key={slug} value={slug}>
              {path}
            </option>
          ))}
        </select>
      </label>
      {options.map(({ id, name, values: choices }) => {
        const selected =
          choices.find((choice) => values.includes(choice.id))?.id ?? '';
        return (
          <label key={id} className="grid gap-1 text-sm font-medium">
            {name}
            <select
              className="rounded-lg border border-border bg-background p-2"
              value={selected}
              disabled={!selected && values.length >= 3}
              onChange={(event) => {
                const next = values.filter((value) => value !== selected);
                if (event.target.value) next.push(event.target.value);
                setValues(next);
              }}
            >
              <option value="">Any</option>
              {choices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.name}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      <Button type="submit">Apply filters</Button>
    </form>
  );
}
