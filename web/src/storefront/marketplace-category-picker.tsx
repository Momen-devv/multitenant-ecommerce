import {
  catalogCategoryTrail,
  type CatalogCategory,
} from '@/lib/shared-catalog';

type Category = Pick<CatalogCategory, 'id' | 'parentId' | 'name' | 'slug'> & {
  count?: number;
};

export function MarketplaceCategoryPicker({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string;
  onChange: (slug: string) => void;
}) {
  const selected = categories.find(({ slug }) => slug === value);
  const trail = selected ? catalogCategoryTrail(selected, categories) : [];

  return (
    <div className="flex min-w-0 flex-wrap gap-3">
      {[null, ...trail].map((parent, depth) => {
        const siblings = categories
          .filter(({ parentId }) => (parentId ?? null) === (parent?.id ?? null))
          .sort(
            (a, b) =>
              (b.count ?? 0) - (a.count ?? 0) || a.name.localeCompare(b.name),
          );
        if (!siblings.length) return null;

        return (
          <label
            key={parent?.id ?? 'root'}
            className="grid min-w-0 basis-full gap-1 text-sm font-medium sm:basis-56"
          >
            {parent ? `${parent.name} subcategory` : 'Category'}
            <select
              className="min-w-0 w-full rounded-lg border border-border bg-background p-2"
              value={trail[depth]?.slug ?? ''}
              onChange={(event) =>
                onChange(event.target.value || parent?.slug || '')
              }
            >
              <option value="">
                {parent ? `All in ${parent.name}` : 'All categories'}
              </option>
              {siblings.map(({ slug, name, count }) => (
                <option key={slug} value={slug}>
                  {count === undefined ? name : `${name} (${count})`}
                </option>
              ))}
            </select>
          </label>
        );
      })}
    </div>
  );
}
