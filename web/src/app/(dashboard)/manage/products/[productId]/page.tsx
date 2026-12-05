import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StoreCommentModeration } from '@/comments/store-comment-moderation';
import { listCategories } from '@/dashboard/load-categories';
import { ProductEditor } from '@/dashboard/product-editor';
import { DashboardShell } from '@/dashboard/shell';
import { ApiError } from '@/lib/api/client';
import { getServerApi } from '@/lib/api/server';
import { requireDashboardAccess } from '@/lib/auth/dashboard-access';
import { storeHref } from '@/storefront/product-display';

export const metadata: Metadata = { title: 'Product editor' };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export default async function ProductEditorPage({
  params,
  searchParams,
}: PageProps<'/manage/products/[productId]'>) {
  const { productId } = await params;
  const creating = productId === 'new';
  if (
    !creating &&
    !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(productId)
  ) {
    notFound();
  }
  const access = await requireDashboardAccess(
    `/manage/products/${productId}`,
    searchParams,
  );
  if (!access.store) notFound();
  const storeId = access.store.storeId;
  const api = await getServerApi();
  if (!access.canViewProducts) {
    if (creating || !access.canModerateComments) notFound();
    const { storeSlug, productSlug } = await searchParams;
    if (
      typeof storeSlug !== 'string' ||
      typeof productSlug !== 'string' ||
      !slugPattern.test(storeSlug) ||
      !slugPattern.test(productSlug)
    )
      notFound();
    const { body } = await api
      .request('/api/v1/stores/{storeSlug}/products/{slug}', 'get', {
        params: { storeSlug, slug: productSlug },
      })
      .catch((error: unknown) => {
        if (error instanceof ApiError && [400, 404].includes(error.status))
          notFound();
        throw error;
      });
    if (
      body.data?.id !== productId.toLowerCase() ||
      body.data.storeId !== storeId
    )
      notFound();

    return (
      <DashboardShell access={access}>
        <div className="space-y-4">
          <Link
            href={`${storeHref(storeSlug)}/products/${encodeURIComponent(productSlug)}#comments`}
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            Back to storefront
          </Link>
          <h1 className="text-2xl font-semibold">{body.data.name}</h1>
          <StoreCommentModeration
            key={`${storeId}/${productId}`}
            product={{ productId, productSlug, storeSlug }}
            storeId={storeId}
            published
          />
        </div>
      </DashboardShell>
    );
  }

  const [profile, categories, details] = await Promise.all([
    api.request('/api/v1/stores/me', 'get'),
    listCategories(api, storeId),
    creating
      ? null
      : api.request('/api/v1/products/{productId}', 'get', {
          params: { productId },
          headers: { 'x-expected-store-id': storeId },
        }),
  ]).catch((error: unknown) => {
    if (error instanceof ApiError && [401, 403, 404].includes(error.status))
      notFound();
    throw error;
  });
  const store = profile.body.data;
  const product = details?.body.data ?? null;
  if (store?.id !== storeId || (!creating && product?.storeId !== store.id)) {
    notFound();
  }

  return (
    <DashboardShell access={access}>
      <Link
        href="/manage/products"
        className="text-sm font-medium text-brand-600 hover:underline"
      >
        Back to Products
      </Link>
      <ProductEditor
        key={`${store.id}/${productId}`}
        product={product}
        store={store}
        categories={categories}
      />
    </DashboardShell>
  );
}
