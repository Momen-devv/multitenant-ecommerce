import type { components } from '@/lib/api/schema';

export type SharedCatalog = components['schemas']['SharedCatalogDto'];
export type CatalogCategory = SharedCatalog['categories'][number];
export type CatalogOption = SharedCatalog['options'][number];
export type CatalogChoice = CatalogOption['values'][number];

export type CatalogLeaf = {
  id: string;
  name: string;
  ancestors: string[];
};

export function catalogCategoryTrail<
  T extends Pick<CatalogCategory, 'id' | 'parentId'>,
>(category: T, categories: T[]) {
  const trail = [category];
  let parentId = category.parentId;
  while (parentId) {
    const parent = categories.find(({ id }) => id === parentId);
    if (!parent) break;
    trail.unshift(parent);
    parentId = parent.parentId;
  }
  return trail;
}

export function catalogCategoryPath(
  category: CatalogCategory,
  categories: CatalogCategory[],
) {
  return catalogCategoryTrail(category, categories)
    .map(({ name }) => name)
    .join(' / ');
}

export function groupCatalogLeaves(categories: CatalogCategory[]) {
  const parents = new Set(categories.map(({ parentId }) => parentId));
  const groups = new Map<
    string,
    { id: string; label: string; items: CatalogLeaf[] }
  >();

  for (const category of categories) {
    if (parents.has(category.id)) continue;
    const trail = catalogCategoryTrail(category, categories);
    const root = trail[0];
    const group = groups.get(root.id) ?? {
      id: root.id,
      label: root.name,
      items: [],
    };
    group.items.push({
      id: category.id,
      name: category.name,
      ancestors: trail.slice(0, -1).map(({ name }) => name),
    });
    groups.set(root.id, group);
  }

  for (const { items } of groups.values()) {
    items.sort((a, b) => a.name.localeCompare(b.name));
  }
  return [...groups.values()].sort((a, b) => a.label.localeCompare(b.label));
}
