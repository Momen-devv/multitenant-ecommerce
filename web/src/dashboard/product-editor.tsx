'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { StoreCommentModeration } from '@/comments/store-comment-moderation';
import { api, ApiError } from '@/lib/api/client';
import type {
  ManagedCategory,
  ManagedProduct,
  ProductContent,
  StoreProfile,
} from '@/lib/api/contracts';
import { storeHref } from '@/storefront/product-display';
import { ProductImages } from './product-images';
import { ProductOptions } from './product-options';
import { ProductStatus } from './product-status';
import { ProductVariants } from './product-variants';
import { Button, buttonVariants } from './ui/button';
import { Field, FieldError, FieldLabel } from './ui/field';
import { Input } from './ui/input';

const panel =
  'space-y-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6';
const categoryLimit = 20;

type CatalogSection = 'options' | 'variants';
type ProductAction =
  | 'details'
  | 'categories'
  | 'status'
  | 'archive'
  | 'images'
  | CatalogSection;

function CategoryFields({
  categories,
  selected,
}: {
  categories: ManagedCategory[];
  selected?: string[];
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-gray-700">
        Assign Categories
      </legend>
      {categories.length ? (
        <>
          <p className="text-sm text-gray-600">
            Select up to {categoryLimit}. Only published Categories appear on
            the storefront.
          </p>
          <div className="grid max-h-56 gap-2 overflow-y-auto rounded-lg border border-gray-200 p-3 sm:grid-cols-2">
            {categories.map(({ id, name, status }) => (
              <label
                key={id}
                className="flex items-start gap-2 text-sm text-gray-700"
              >
                <input
                  type="checkbox"
                  name="categoryIds"
                  value={id}
                  defaultChecked={selected?.includes(id)}
                  className="mt-0.5 accent-brand-600"
                />
                <span>
                  {name}{' '}
                  {status === 'draft' && (
                    <span className="text-gray-500">(draft)</span>
                  )}
                </span>
              </label>
            ))}
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-600">
          No Categories are available.{' '}
          <Link
            href="/manage/categories"
            prefetch={false}
            className="text-brand-600 hover:underline"
          >
            Manage Categories
          </Link>
        </p>
      )}
    </fieldset>
  );
}

export function ProductEditor({
  product: initialProduct,
  store,
  categories,
}: {
  product: ManagedProduct | null;
  store: StoreProfile;
  categories: ManagedCategory[];
}) {
  const router = useRouter();
  const [product, setProduct] = useState(initialProduct);
  const [categoryVersion, setCategoryVersion] = useState(
    initialProduct?.version ?? 0,
  );
  const [pending, setPending] = useState<ProductAction | null>(null);
  const [navigating, setNavigating] = useState(false);
  const [feedback, setFeedback] = useState<{
    action: ProductAction;
    error?: string;
    notice?: string;
    stale?: boolean;
  } | null>(null);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [catalogNeedsReload, setCatalogNeedsReload] = useState(false);
  const [galleryNeedsReload, setGalleryNeedsReload] = useState(false);
  const busy = pending !== null || navigating;
  const archived = product?.status === 'archived';
  const assignable = categories.filter(({ status }) => status !== 'archived');
  const supportsDefaultVariant = store.defaultCurrency.toLowerCase() === 'usd';
  const headers = { 'x-expected-store-id': store.id };

  async function run(
    action: ProductAction,
    operation: () => Promise<string | void>,
  ) {
    if (busy) return false;
    setFeedback(null);
    setPending(action);
    try {
      const notice = await operation();
      if (notice) setFeedback({ action, notice });
      return true;
    } catch (error) {
      setFeedback({
        action,
        error:
          error instanceof Error
            ? error.message
            : 'The Product request failed. Try again.',
        stale:
          error instanceof ApiError &&
          (action === 'categories'
            ? error.status === 409
            : (action === 'options' || action === 'variants') &&
              [404, 409].includes(error.status)),
      });
      return false;
    } finally {
      setPending(null);
    }
  }

  async function reloadCatalog() {
    if (!product) return;
    const { body } = await api.request('/api/v1/products/{productId}', 'get', {
      params: { productId: product.id },
      headers,
    });
    const fresh = body.data;
    if (fresh.storeId !== store.id)
      throw new Error('Switch back to this Product’s Store to continue.');
    const categoryIds = new Set(product.categories.map(({ id }) => id));
    if (
      categoryVersion === product.version &&
      fresh.categories.length === categoryIds.size &&
      fresh.categories.every(({ id }) => categoryIds.has(id))
    ) {
      setCategoryVersion(fresh.version);
    }
    setProduct(fresh);
    setCatalogNeedsReload(false);
  }

  function saveCatalog(
    section: CatalogSection,
    operation: () => Promise<unknown>,
    notice: string,
  ) {
    if (catalogNeedsReload) return Promise.resolve(false);
    return run(section, async () => {
      await operation();
      try {
        await reloadCatalog();
        return notice;
      } catch {
        setCatalogNeedsReload(true);
        throw new Error(
          `${notice} Reload the catalog to see the latest values before making another change.`,
        );
      }
    });
  }

  async function reloadGallery() {
    if (!product) return;
    const { body } = await api.request(
      '/api/v1/products/{productId}/images',
      'get',
      { params: { productId: product.id }, headers },
    );
    setProduct({ ...product, images: body.data });
    await reloadCatalog();
    setGalleryNeedsReload(false);
  }

  function saveGallery(operation: () => Promise<unknown>, notice: string) {
    if (galleryNeedsReload) return;
    void run('images', async () => {
      let failure: Error | undefined;
      try {
        await operation();
      } catch (error) {
        failure =
          error instanceof Error
            ? error
            : new Error('The image request failed.');
      }
      try {
        await reloadGallery();
      } catch {
        setGalleryNeedsReload(true);
        throw new Error(
          `${failure?.message ?? notice} Reload the gallery to check the saved images.`,
        );
      }
      if (failure) throw failure;
      return notice;
    });
  }

  function catalogFeedback(section: CatalogSection) {
    const showReload =
      catalogNeedsReload || (feedback?.action === section && feedback.stale);
    if (!showReload && feedback?.action !== section) return null;
    return (
      <div className="sticky bottom-3 z-10 space-y-2 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
        {message(section)}
        {showReload && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              void run(section, async () => {
                await reloadCatalog();
                return 'Catalog reloaded. Review the current values and try again.';
              });
            }}
          >
            Reload catalog
          </Button>
        )}
      </div>
    );
  }

  function updateContent(content: ProductContent) {
    if (!product) return;
    setProduct({ ...product, ...content });
    // A version jump can include another editor's Category changes. Keep the
    // original Category version so those changes cannot be overwritten.
    if (
      categoryVersion === product.version &&
      content.version === product.version + 1
    ) {
      setCategoryVersion(content.version);
    }
  }

  function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void run('details', async () => {
      const name = String(fields.get('name')).trim();
      const description = String(fields.get('description')).trim() || null;
      if (!name) throw new Error('Enter a Product name.');

      if (product) {
        const { body } = await api.request(
          '/api/v1/products/{productId}',
          'patch',
          {
            params: { productId: product.id },
            headers,
            body: { name, description },
          },
        );
        updateContent(body.data);
        return 'Product details saved.';
      }

      const slug = String(fields.get('slug')).trim() || undefined;
      const categoryIds = fields.getAll('categoryIds').map(String);
      if (categoryIds.length > categoryLimit)
        throw new Error(`Select up to ${categoryLimit} Categories.`);
      const draft = { name, slug, description, categoryIds };
      const price = String(fields.get('price') ?? '').trim();
      const stock = String(fields.get('stock') ?? '').trim();
      if (!price && stock)
        throw new Error('Enter a price to create the default Variant.');
      if (price && (!/^\d+(?:\.\d{1,2})?$/.test(price) || Number(price) <= 0)) {
        throw new Error(
          'Enter a price greater than zero with up to two decimal places.',
        );
      }

      const { body } = price
        ? await api.request('/api/v1/products/setup', 'post', {
            headers,
            body: {
              ...draft,
              variants: [
                {
                  price: Math.round(Number(price) * 100),
                  inventoryPolicy: 'tracked',
                  onHand: Number(stock),
                },
              ],
            },
          })
        : await api.request('/api/v1/products', 'post', {
            headers,
            body: draft,
          });
      setNavigating(true);
      router.replace(`/manage/products/${encodeURIComponent(body.data.id)}`);
    });
  }

  function saveCategories(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!product) return;
    const categoryIds = new FormData(event.currentTarget)
      .getAll('categoryIds')
      .map(String);
    void run('categories', async () => {
      if (categoryIds.length > categoryLimit)
        throw new Error(`Select up to ${categoryLimit} Categories.`);
      const { body } = await api.request(
        '/api/v1/products/{productId}/categories',
        'put',
        {
          params: { productId: product.id },
          headers,
          body: { categoryIds, expectedVersion: categoryVersion },
        },
      );
      setProduct(body.data);
      setCategoryVersion(body.data.version);
      return 'Product Categories saved.';
    });
  }

  function changeStatus() {
    if (!product) return;
    const status = product.status === 'draft' ? 'published' : 'draft';
    void run('status', async () => {
      const { body } = await api.request(
        '/api/v1/products/{productId}/status',
        'patch',
        {
          params: { productId: product.id },
          headers,
          body: { status },
        },
      );
      updateContent(body.data);
      return status === 'published'
        ? 'Product published. Search results may take a moment to update.'
        : 'Product returned to draft.';
    });
  }

  function archiveProduct() {
    if (!product) return;
    void run('archive', async () => {
      await api.request('/api/v1/products/{productId}', 'delete', {
        params: { productId: product.id },
        headers,
      });
      setNavigating(true);
      router.replace('/manage/products');
    });
  }

  function message(action: ProductAction) {
    if (feedback?.action !== action) return null;
    return feedback.error ? (
      <FieldError>{feedback.error}</FieldError>
    ) : (
      <p role="status" className="text-sm text-gray-700">
        {feedback.notice}
      </p>
    );
  }

  const selected = product?.categories.map(({ id }) => id);
  const activeVariants =
    product?.variants.filter(({ status }) => status === 'active').length ?? 0;
  const imageCount = product?.images.length ?? 0;

  return (
    <div className="mt-3 space-y-6">
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">
          {product?.name ?? 'New Product'}
        </h1>
        {product && <ProductStatus status={product.status} />}
      </header>
      {product && (
        <nav
          aria-label="Product sections"
          className="flex flex-wrap gap-4 text-sm font-medium text-brand-600"
        >
          <a href="#images" className="hover:underline">
            Images
          </a>
          <a href="#options" className="hover:underline">
            Options
          </a>
          <a href="#variants" className="hover:underline">
            Variants and inventory
          </a>
          <a href="#comments" className="hover:underline">
            Comment moderation
          </a>
        </nav>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <form onSubmit={saveDetails} className={panel}>
            <h2 className="font-semibold">Product details</h2>
            <fieldset disabled={busy || archived} className="space-y-4">
              <Field>
                <FieldLabel>Name</FieldLabel>
                <Input
                  name="name"
                  required
                  maxLength={200}
                  defaultValue={product?.name}
                />
              </Field>
              <Field>
                <FieldLabel>Slug{product ? '' : ' (optional)'}</FieldLabel>
                <Input
                  name="slug"
                  readOnly={!!product}
                  maxLength={200}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  defaultValue={product?.slug}
                  aria-describedby="product-slug-hint"
                />
                <p id="product-slug-hint" className="text-sm text-gray-600">
                  {product
                    ? 'The slug is set when the Product is created.'
                    : 'Leave blank to generate a slug from the name.'}
                </p>
              </Field>
              <Field controlId="product-description">
                <FieldLabel>Description (optional)</FieldLabel>
                <textarea
                  id="product-description"
                  name="description"
                  defaultValue={product?.description ?? ''}
                  rows={5}
                  maxLength={50000}
                  className="rounded-[10px] border border-gray-300 px-4 py-2.5 shadow-theme-xs outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20"
                />
              </Field>
              {!product && <CategoryFields categories={assignable} />}
              {!product && supportsDefaultVariant && (
                <fieldset className="space-y-3 border-t border-gray-200 pt-3">
                  <legend className="text-sm font-medium text-gray-700">
                    Default Variant (optional)
                  </legend>
                  <p className="text-sm text-gray-600">
                    Add a price to create one Variant without options.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field>
                      <FieldLabel>Price (USD)</FieldLabel>
                      <Input
                        name="price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </Field>
                    <Field>
                      <FieldLabel>Units in stock</FieldLabel>
                      <Input
                        name="stock"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                      />
                    </Field>
                  </div>
                </fieldset>
              )}
              {message('details')}
              {!archived && (
                <Button type="submit">
                  {pending === 'details' || navigating
                    ? 'Saving…'
                    : product
                      ? 'Save details'
                      : 'Create draft'}
                </Button>
              )}
            </fieldset>
          </form>
          {product && (
            <form onSubmit={saveCategories} className={panel}>
              {archived ? (
                <p className="text-sm text-gray-600">
                  Categories:{' '}
                  {product.categories.map(({ name }) => name).join(', ') ||
                    'None'}
                </p>
              ) : (
                <fieldset disabled={busy} className="space-y-4">
                  <CategoryFields categories={assignable} selected={selected} />
                  {message('categories')}
                  {categoryVersion !== product.version && (
                    <p className="text-sm text-gray-600">
                      Reload the editor to see the latest Category assignments
                      before saving.
                    </p>
                  )}
                  {categoryVersion !== product.version || feedback?.stale ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => window.location.reload()}
                    >
                      Reload editor
                    </Button>
                  ) : null}
                  {assignable.length > 0 && (
                    <Button
                      type="submit"
                      disabled={categoryVersion !== product.version}
                    >
                      {pending === 'categories' ? 'Saving…' : 'Save Categories'}
                    </Button>
                  )}
                </fieldset>
              )}
            </form>
          )}
        </div>
        {product && (
          <section className={panel}>
            <h2 className="font-semibold">Publishing</h2>
            {product.status === 'draft' && (
              <>
                <p className="text-sm text-gray-600">
                  Publishing requires at least one image and one complete,
                  active Variant.
                </p>
                <p className="text-sm text-gray-600">
                  {imageCount} {imageCount === 1 ? 'image' : 'images'} ·{' '}
                  {activeVariants} active{' '}
                  {activeVariants === 1 ? 'Variant' : 'Variants'}
                </p>
              </>
            )}
            {archived && (
              <p className="text-sm text-gray-600">
                This Product was permanently archived.
              </p>
            )}
            {message('status')}
            {!archived && (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={changeStatus}
                  disabled={busy || catalogNeedsReload}
                >
                  {pending === 'status'
                    ? 'Updating…'
                    : product.status === 'draft'
                      ? 'Publish'
                      : 'Return to draft'}
                </Button>
                {product.status === 'published' && (
                  <Link
                    href={`${storeHref(store.slug)}/products/${encodeURIComponent(product.slug)}`}
                    prefetch={false}
                    className={buttonVariants({ variant: 'outline' })}
                  >
                    View on storefront
                  </Link>
                )}
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setFeedback(null);
                    setConfirmArchive(true);
                  }}
                >
                  Archive
                </Button>
              </div>
            )}
          </section>
        )}
      </div>
      {product && (
        <>
          <ProductImages
            product={product}
            storeId={store.id}
            disabled={busy || galleryNeedsReload}
            save={saveGallery}
            feedback={message('images')}
            pending={pending === 'images'}
            reload={
              galleryNeedsReload
                ? () =>
                    void run('images', async () => {
                      await reloadGallery();
                      return 'Gallery reloaded.';
                    })
                : undefined
            }
          />
          <ProductOptions
            product={product}
            storeId={store.id}
            disabled={busy || catalogNeedsReload}
            save={(operation, notice) =>
              saveCatalog('options', operation, notice)
            }
            feedback={catalogFeedback('options')}
          />
          <ProductVariants
            product={product}
            storeId={store.id}
            currency={store.defaultCurrency}
            disabled={busy || catalogNeedsReload}
            save={(operation, notice) =>
              saveCatalog('variants', operation, notice)
            }
            feedback={catalogFeedback('variants')}
          />
          <StoreCommentModeration
            product={{
              productId: product.id,
              productSlug: product.slug,
              storeSlug: store.slug,
            }}
            storeId={store.id}
            published={product.status === 'published'}
          />
        </>
      )}
      {product && (
        <AlertDialog.Root
          open={confirmArchive}
          onOpenChange={(open) => !busy && setConfirmArchive(open)}
        >
          <AlertDialog.Portal>
            <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
            <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-1/2 space-y-4 rounded-xl bg-white p-6 shadow-lg">
              <AlertDialog.Title className="text-lg font-semibold">
                Archive {product.name}?
              </AlertDialog.Title>
              <AlertDialog.Description className="text-sm text-gray-600">
                This permanently archives the Product and all its active
                Variants and removes it from the storefront.
              </AlertDialog.Description>
              {message('archive')}
              <div className="flex flex-wrap justify-end gap-2">
                <AlertDialog.Close
                  render={<Button variant="outline" disabled={busy} />}
                >
                  Cancel
                </AlertDialog.Close>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={busy}
                  onClick={archiveProduct}
                >
                  {pending === 'archive' || navigating
                    ? 'Archiving…'
                    : 'Archive Product'}
                </Button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      )}
    </div>
  );
}
