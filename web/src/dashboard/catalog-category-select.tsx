'use client';

import { Combobox } from '@base-ui/react/combobox';
import { Check, ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ManagedProduct } from '@/lib/api/contracts';
import {
  groupCatalogLeaves,
  type CatalogLeaf,
  type SharedCatalog,
} from '@/lib/shared-catalog';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';

const selectClass =
  'w-full rounded-lg border border-gray-300 bg-white p-2 text-sm';

export function CatalogCategorySelect({
  catalog,
  product,
}: {
  catalog: SharedCatalog;
  product?: ManagedProduct;
}) {
  const { categories, options } = catalog;
  const groups = useMemo(() => groupCatalogLeaves(categories), [categories]);
  const [selectedId, setSelectedId] = useState(
    product?.catalogCategoryId ?? '',
  );
  const choice = groups
    .flatMap(({ items }) => items)
    .find(({ id }) => id === selectedId);
  const selected = categories.find(({ id }) => id === choice?.id);

  return (
    <>
      <Field controlId="product-catalog-category">
        <FieldLabel>Category</FieldLabel>
        <Combobox.Root<CatalogLeaf>
          items={groups}
          name="catalogCategoryId"
          value={choice ?? null}
          onValueChange={(value) => setSelectedId(value?.id ?? '')}
          itemToStringLabel={({ name }) => name}
          itemToStringValue={({ id }) => id}
          filter={({ name, ancestors }, search) => {
            const path = [...ancestors, name].join(' ').toLowerCase();
            return search
              .toLowerCase()
              .trim()
              .split(/\s+/)
              .every((word) => path.includes(word));
          }}
          required
          autoHighlight
        >
          <div className="relative">
            <Combobox.Input
              id="product-catalog-category"
              render={<Input className="pe-11" />}
              placeholder="Search categories"
              aria-describedby={
                choice?.ancestors.length ? 'product-category-path' : undefined
              }
            />
            <Combobox.Trigger
              type="button"
              aria-label="Browse categories"
              className="absolute inset-y-1 end-1 grid w-9 place-items-center rounded-md text-gray-600 hover:bg-gray-100 focus-visible:outline-2 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <ChevronDown aria-hidden="true" className="size-4" />
            </Combobox.Trigger>
          </div>
          <Combobox.Portal>
            <Combobox.Positioner
              sideOffset={6}
              align="start"
              className="z-50 w-(--anchor-width)"
            >
              <Combobox.Popup className="rounded-xl border border-gray-200 bg-white text-gray-900 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
                <Combobox.Empty className="px-3 py-3 text-sm text-gray-600 empty:hidden dark:text-gray-300">
                  No matching categories.
                </Combobox.Empty>
                <Combobox.List className="max-h-[min(19rem,var(--available-height))] overflow-y-auto overscroll-contain p-1 data-[empty]:p-0">
                  {({ id, label, items }: (typeof groups)[number]) => (
                    <Combobox.Group key={id} items={items}>
                      {items.some(({ ancestors }) => ancestors.length > 0) && (
                        <Combobox.GroupLabel className="px-2 pt-2 pb-1 text-xs font-semibold text-gray-600 dark:text-gray-300">
                          {label}
                        </Combobox.GroupLabel>
                      )}
                      <Combobox.Collection>
                        {(item: CatalogLeaf) => (
                          <Combobox.Item
                            key={item.id}
                            value={item}
                            className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-gray-100 dark:data-[highlighted]:bg-gray-800"
                          >
                            <span>
                              <span className="block font-medium">
                                {item.name}
                              </span>
                              {item.ancestors.length > 1 && (
                                <span className="block text-xs text-gray-600 dark:text-gray-300">
                                  {item.ancestors.slice(1).join(' › ')}
                                </span>
                              )}
                            </span>
                            <Combobox.ItemIndicator>
                              <Check aria-hidden="true" className="size-4" />
                            </Combobox.ItemIndicator>
                          </Combobox.Item>
                        )}
                      </Combobox.Collection>
                    </Combobox.Group>
                  )}
                </Combobox.List>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
        {!!choice?.ancestors.length && (
          <p
            id="product-category-path"
            className="text-xs text-gray-600 dark:text-gray-300"
          >
            {choice.ancestors.join(' › ')}
          </p>
        )}
      </Field>
      {options.map(({ id, name, productField, values }) =>
        productField && selected?.optionIds.includes(id) ? (
          <Field key={id} controlId={productField}>
            <FieldLabel>{name}</FieldLabel>
            <select
              id={productField}
              name={productField}
              defaultValue={product?.[productField] ?? ''}
              className={selectClass}
            >
              <option value="">Select {name.toLowerCase()} (optional)</option>
              {values.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </Field>
        ) : null,
      )}
    </>
  );
}
