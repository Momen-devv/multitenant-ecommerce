'use client';

import { ChevronRight, ListFilter } from 'lucide-react';
import Link from 'next/link';
import { useId, useState } from 'react';
import type { components } from '@/lib/api/schema';
import { catalogCategoryTrail } from '@/lib/shared-catalog';
import { cn } from '@/lib/utils';
import { storeCatalogHref } from './product-display';
import { Button } from './ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';

type Category = components['schemas']['StorefrontCatalogCategoryDto'];

type CategoryNavProps = {
  storeSlug: string;
  categories: Category[];
  selected?: Category;
  query?: string;
  legacyPage: boolean;
};

function CategoryTree({
  storeSlug,
  categories,
  selected,
  query,
  legacyPage,
  onNavigate,
}: CategoryNavProps & { onNavigate?: () => void }) {
  const treeId = useId();
  const childrenByParent = new Map<string | null, Category[]>();
  for (const category of categories) {
    const siblings = childrenByParent.get(category.parentId) ?? [];
    siblings.push(category);
    childrenByParent.set(category.parentId, siblings);
  }
  const roots = childrenByParent.get(null) ?? [];

  function expandBranch(id: string, open: Set<string>) {
    let children = childrenByParent.get(id);
    while (children?.length) {
      open.add(id);
      if (children.length !== 1) break;
      id = children[0].id;
      children = childrenByParent.get(id);
    }
  }

  const [openBranches, setOpenBranches] = useState(() => {
    const open = new Set<string>();
    if (selected) {
      for (const { id } of catalogCategoryTrail(selected, categories))
        open.add(id);
      expandBranch(selected.id, open);
    } else if (roots.length === 1) {
      expandBranch(roots[0].id, open);
    }
    return open;
  });

  function toggle(id: string) {
    setOpenBranches((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else expandBranch(id, next);
      return next;
    });
  }

  function categoryLink(name: string, slug?: string) {
    const current = !legacyPage && slug === selected?.slug;
    return (
      <Link
        href={storeCatalogHref(storeSlug, { catalogCategory: slug, q: query })}
        scroll={false}
        onNavigate={onNavigate}
        aria-current={current ? 'page' : undefined}
        className={cn(
          'flex min-h-11 min-w-0 flex-1 items-center rounded-md px-2 py-2 text-sm break-words hover:bg-accent focus-visible:outline-2',
          current && 'bg-accent font-semibold',
        )}
      >
        <span className="min-w-0">{name}</span>
      </Link>
    );
  }

  function branch({ id, name, slug }: Category) {
    const children = childrenByParent.get(id);
    const open = openBranches.has(id);
    const groupId = `${treeId}-${id}`;
    return (
      <li key={id}>
        <div className="flex items-center gap-1">
          {categoryLink(name, slug)}
          {children && (
            <button
              type="button"
              aria-label={`Subcategories of ${name}`}
              aria-expanded={open}
              aria-controls={groupId}
              onClick={() => toggle(id)}
              className="grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2"
            >
              <ChevronRight
                aria-hidden="true"
                className={cn('size-4', open && 'rotate-90')}
              />
            </button>
          )}
        </div>
        {children && (
          <ul id={groupId} hidden={!open} className="ms-2 border-s ps-2">
            {open && children.map(branch)}
          </ul>
        )}
      </li>
    );
  }

  return (
    <nav aria-label="Store categories">
      <ul>
        <li>{categoryLink('All products')}</li>
        {roots.map(branch)}
      </ul>
    </nav>
  );
}

export function StoreCategorySidebar(props: CategoryNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const selectionKey = props.selected?.id ?? '';

  return (
    <>
      <aside className="hidden self-start rounded-xl border p-2 lg:block">
        <p className="px-2 pt-1.5 pb-1 text-sm font-semibold">Categories</p>
        <CategoryTree key={selectionKey} {...props} />
      </aside>
      <div className="lg:hidden">
        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger render={<Button type="button" variant="outline" />}>
            <ListFilter aria-hidden="true" />
            Categories
          </SheetTrigger>
          <SheetContent side="left" portalClassName="storefront-theme">
            <SheetHeader>
              <SheetTitle>Categories</SheetTitle>
            </SheetHeader>
            <div className="min-h-0 overflow-y-auto overscroll-contain px-3 pb-4">
              <CategoryTree
                key={selectionKey}
                {...props}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
