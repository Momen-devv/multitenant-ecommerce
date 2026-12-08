import { notFound } from 'next/navigation';
import {
  CatalogProducts,
  getStoreCategories,
  StorefrontCatalog,
} from '@/storefront/storefront-catalog';

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ storeSlug: string; categorySlug: string }>;
  searchParams: Promise<{ cursor?: string | string[] }>;
}) {
  const { storeSlug, categorySlug } = await params;
  const [categories, { cursor }] = await Promise.all([
    getStoreCategories(storeSlug),
    searchParams,
  ]);
  const category = categories.find(({ slug }) => slug === categorySlug);
  if (!category) return notFound();

  return (
    <StorefrontCatalog
      storeSlug={storeSlug}
      categories={categories}
      activePage={category}
      title={category.name}
    >
      {typeof category.description === 'string' && category.description && (
        <p className="mb-5 whitespace-pre-wrap text-muted-foreground">
          {category.description}
        </p>
      )}
      <CatalogProducts
        storeSlug={storeSlug}
        category={category}
        cursor={Array.isArray(cursor) ? cursor[0] : cursor}
      />
    </StorefrontCatalog>
  );
}
