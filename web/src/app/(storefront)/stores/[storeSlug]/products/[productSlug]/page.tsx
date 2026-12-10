import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import {
  commentError,
  listComments,
  type CommentProduct,
} from '@/comments/api';
import { ShopperComments } from '@/comments/shopper-comments';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import {
  canModerateStoreComments,
  getStoreAccess,
} from '@/lib/auth/dashboard-access';
import { authHref } from '@/lib/auth/navigation';
import { ProductDetail } from '@/storefront/product-detail';
import { storeHref } from '@/storefront/product-display';
import { ProductGrid } from '@/storefront/product-grid';
import { SearchForm } from '@/storefront/search-form';
import { StoreCheckoutSummary } from '@/storefront/store-checkout-summary';
import { getStorefront } from '@/storefront/storefront-profile';
import { StorefrontView } from '@/storefront/storefront-view';

export default async function ProductPage({
  params,
  searchParams,
}: PageProps<'/stores/[storeSlug]/products/[productSlug]'>) {
  const { storeSlug, productSlug } = await params;
  const api = await getServerApi();
  const [{ body }, store] = await Promise.all([
    api
      .request('/api/v1/stores/{storeSlug}/products/{slug}', 'get', {
        params: { storeSlug, slug: productSlug },
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) notFound();
        throw error;
      }),
    getStorefront(storeSlug),
  ]);
  const product = body.data;
  if (!product) throw new Error('Missing Product details');
  const { variant, quantity } = await searchParams;
  const initialVariantId = typeof variant === 'string' ? variant : undefined;
  const initialQuantity =
    typeof quantity === 'string' && /^[1-9]\d?$/.test(quantity)
      ? Number(quantity)
      : 1;
  const storefrontPath = storeHref(storeSlug);
  const productPath = `${storefrontPath}/products/${encodeURIComponent(productSlug)}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <StorefrontView storeSlug={storeSlug} productId={product.id} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={storefrontPath}
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Back to {store.name}
        </Link>
        <div className="w-full sm:max-w-sm">
          <SearchForm storeSlug={storeSlug} storeName={store.name} />
        </div>
      </div>
      <ProductDetail
        key={`${product.id}:${initialVariantId}:${initialQuantity}`}
        product={product}
        productPath={productPath}
        initialVariantId={initialVariantId}
        initialQuantity={initialQuantity}
        checkoutAvailable={store.checkout.checkoutAvailable}
      >
        <StoreCheckoutSummary checkout={store.checkout} />
      </ProductDetail>
      <Suspense>
        <RelatedProducts
          storeSlug={storeSlug}
          storeName={store.name}
          productId={product.id}
        />
      </Suspense>
      <Suspense
        fallback={
          <p role="status" className="mt-12 text-sm">
            Loading comments…
          </p>
        }
      >
        <ProductComments
          product={{ productId: product.id, storeSlug, productSlug }}
          productPath={productPath}
          storeId={product.storeId}
        />
      </Suspense>
    </div>
  );
}

async function RelatedProducts({
  storeSlug,
  storeName,
  productId,
}: {
  storeSlug: string;
  storeName: string;
  productId: string;
}) {
  const api = await getServerApi();
  const response = await api
    .request('/api/v1/stores/{storeSlug}/products', 'get', {
      params: { storeSlug },
      query: { limit: 5 },
    })
    .catch(() => null);
  const products = (response?.body.data?.items ?? [])
    .filter(({ id }) => id !== productId)
    .slice(0, 4)
    .map((product) => ({ ...product, storeSlug }));
  if (!products.length) return null;

  return (
    <section className="mt-12 border-t pt-8" aria-labelledby="related-products">
      <h2 id="related-products" className="text-xl font-semibold">
        More from {storeName}
      </h2>
      <ProductGrid products={products} headingLevel="h3" />
    </section>
  );
}

async function ProductComments({
  product,
  productPath,
  storeId,
}: {
  product: CommentProduct;
  productPath: string;
  storeId: string;
}) {
  const api = await getServerApi();
  const [firstPage, viewer] = await Promise.all([
    listComments(api, product).catch((error: unknown) => ({
      error: commentError(error, 'Comments could not be loaded.'),
    })),
    api
      .request('/api/v1/auth/get-session', 'get', {
        query: { disableCookieCache: true },
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401)
          return { body: null };
        return {
          body: null,
          error: commentError(
            error,
            'Your sign-in status could not be checked.',
          ),
        };
      }),
  ]);
  const userId = viewer.body?.user.id;
  const [own, staffStore] = await Promise.all([
    userId
      ? listComments(api, product, { userId })
          .then(({ items }) => ({ comment: items[0] }))
          .catch((error: unknown) => ({
            error: commentError(error, 'Your comment could not be loaded.'),
          }))
      : Promise.resolve(null),
    getStoreAccess(viewer.body?.session.activeOrganizationId).catch(() => null),
  ]);
  const query = new URLSearchParams({
    storeSlug: product.storeSlug,
    productSlug: product.productSlug,
  });

  return (
    <>
      <ShopperComments
        key={`${product.productId}:${userId ?? ''}`}
        product={product}
        firstPage={firstPage}
        userId={userId}
        ownComment={own && 'comment' in own ? own.comment : undefined}
        ownError={
          own && 'error' in own
            ? own.error
            : 'error' in viewer
              ? viewer.error
              : undefined
        }
        signInUrl={authHref('/sign-in', `${productPath}#comments`)}
      />
      {staffStore?.storeId === storeId &&
        canModerateStoreComments(staffStore) && (
          <Link
            href={`/manage/products/${encodeURIComponent(product.productId)}?${query}#comments`}
            prefetch={false}
            className="mt-4 inline-block text-sm font-medium underline"
          >
            Moderate comments as Store staff
          </Link>
        )}
    </>
  );
}
