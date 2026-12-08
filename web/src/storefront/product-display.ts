export function storeHref(slug: string) {
  return `/stores/${encodeURIComponent(slug)}`;
}

export function storeSearchHref(storeSlug: string) {
  return `${storeHref(storeSlug)}/search`;
}

export function categoryHref(storeSlug: string, categorySlug: string) {
  return `${storeHref(storeSlug)}/categories/${encodeURIComponent(categorySlug)}`;
}

export function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(
    price / 100,
  );
}
