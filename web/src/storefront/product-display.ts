export function storeHref(slug: string) {
  return `/stores/${encodeURIComponent(slug)}`;
}

export function storeSearchHref(storeSlug: string) {
  return `${storeHref(storeSlug)}/search`;
}

export function storeCatalogHref(
  storeSlug: string,
  {
    catalogCategory,
    q,
    cursor,
    offset,
  }: {
    catalogCategory?: string;
    q?: string;
    cursor?: string;
    offset?: number;
  } = {},
) {
  return {
    pathname:
      q === undefined ? storeHref(storeSlug) : storeSearchHref(storeSlug),
    query: {
      ...(catalogCategory && { catalogCategory }),
      ...(q !== undefined && { q }),
      ...(cursor && { cursor }),
      ...(offset !== undefined && { offset }),
    },
  };
}

export function categoryHref(storeSlug: string, categorySlug: string) {
  return `${storeHref(storeSlug)}/categories/${encodeURIComponent(categorySlug)}`;
}

export function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(
    price / 100,
  );
}
