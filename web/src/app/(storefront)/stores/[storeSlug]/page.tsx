import { notFound } from 'next/navigation';
import {
  CatalogProducts,
  getStoreCatalogCategories,
  StorefrontCatalog,
} from '@/storefront/storefront-catalog';

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ storeSlug: string }>;
  searchParams: Promise<{
    cursor?: string | string[];
    catalogCategory?: string | string[];
  }>;
}) {
  const { storeSlug } = await params;
  const [categories, { cursor, catalogCategory }] = await Promise.all([
    getStoreCatalogCategories(storeSlug),
    searchParams,
  ]);
  const slug = Array.isArray(catalogCategory)
    ? catalogCategory[0]
    : catalogCategory;
  const selected = categories.find((category) => category.slug === slug);
  if (slug && !selected) notFound();

  return (
    <StorefrontCatalog
      storeSlug={storeSlug}
      categories={categories}
      selected={selected}
    >
      <CatalogProducts
        storeSlug={storeSlug}
        catalogCategory={selected?.slug}
        cursor={Array.isArray(cursor) ? cursor[0] : cursor}
      />
    </StorefrontCatalog>
  );
}
