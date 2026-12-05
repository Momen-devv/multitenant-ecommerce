import {
  CatalogProducts,
  getStoreCategories,
  StorefrontCatalog,
} from '@/storefront/storefront-catalog';

export default async function StorePage({
  params,
  searchParams,
}: {
  params: Promise<{ storeSlug: string }>;
  searchParams: Promise<{ cursor?: string | string[] }>;
}) {
  const { storeSlug } = await params;
  const [categories, { cursor }] = await Promise.all([
    getStoreCategories(storeSlug),
    searchParams,
  ]);

  return (
    <StorefrontCatalog
      storeSlug={storeSlug}
      categories={categories}
      activePage="catalog"
    >
      <CatalogProducts
        storeSlug={storeSlug}
        cursor={Array.isArray(cursor) ? cursor[0] : cursor}
      />
    </StorefrontCatalog>
  );
}
