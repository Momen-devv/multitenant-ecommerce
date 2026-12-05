export function checkoutPath(storeId: string | string[] | undefined) {
  if (
    typeof storeId === 'string' &&
    /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(storeId)
  ) {
    return `/checkout/${storeId}`;
  }
}

export function withAddress(path: string, addressId?: string) {
  const url = new URL(path, 'https://marketplace.invalid');
  if (addressId) url.searchParams.set('addressId', addressId);
  return url.pathname + url.search;
}
