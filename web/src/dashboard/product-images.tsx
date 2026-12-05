'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import Image from 'next/image';
import { useState, type FormEvent, type ReactNode } from 'react';
import { api } from '@/lib/api/client';
import type { ManagedProduct } from '@/lib/api/contracts';
import { Button } from './ui/button';
import { Field, FieldError, FieldLabel } from './ui/field';
import { Input } from './ui/input';

const galleryPath = '/api/v1/products/{productId}/images';
const bulkPath = '/api/v1/products/{productId}/images/bulk';
const imagePath = '/api/v1/products/{productId}/images/{imageId}';
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImages = 10;
const maxBytes = 5 * 1024 * 1024;
const maxAltLength = 255;

export function ProductImages({
  product,
  storeId,
  disabled,
  pending,
  save,
  feedback,
  reload,
}: {
  product: ManagedProduct;
  storeId: string;
  disabled: boolean;
  pending: boolean;
  save: (operation: () => Promise<unknown>, notice: string) => void;
  feedback: ReactNode;
  reload?: () => void;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadError, setUploadError] = useState<string>();
  const [selected, setSelected] = useState<string[]>([]);
  const [deletion, setDeletion] = useState<{ ids: string[]; bulk: boolean }>();
  const { images } = product;
  const selectedIds = images
    .map(({ id }) => id)
    .filter((id) => selected.includes(id));
  const remaining = maxImages - images.length;
  const archived = product.status === 'archived';
  const params = { productId: product.id };
  const headers = { 'x-expected-store-id': storeId };

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || !files.length) return;
    if (files.length > remaining) {
      setUploadError(`Choose up to ${remaining} more images.`);
      return;
    }
    const invalid = files.find(
      (file) =>
        (file.type && !imageTypes.includes(file.type)) ||
        !file.size ||
        file.size >= maxBytes,
    );
    if (invalid) {
      setUploadError(
        `${invalid.name} must be a JPEG, PNG, or WebP file under 5 MiB.`,
      );
      return;
    }
    const form = event.currentTarget;
    const body = new FormData();
    const single = files.length === 1;
    for (const file of files) body.append(single ? 'image' : 'images', file);
    if (single) {
      const altText = String(new FormData(form).get('altText') ?? '').trim();
      if (altText) body.append('altText', altText);
    }
    setUploadError(undefined);
    save(
      async () => {
        await api.request(single ? galleryPath : bulkPath, 'post', {
          params,
          headers,
          body,
        });
        form.reset();
        setFiles([]);
      },
      single ? 'Image uploaded.' : `${files.length} images uploaded.`,
    );
  }

  function move(index: number, step: number) {
    const imageIds = images.map(({ id }) => id);
    const [id] = imageIds.splice(index, 1);
    imageIds.splice(index + step, 0, id);
    save(
      () =>
        api.request(`${galleryPath}/order`, 'put', {
          params,
          headers,
          body: { imageIds },
        }),
      'Image order saved.',
    );
  }

  function remove() {
    if (!deletion) return;
    const { ids, bulk } = deletion;
    setDeletion(undefined);
    save(
      async () => {
        if (bulk) {
          await api.request(bulkPath, 'delete', {
            params,
            headers,
            body: { imageIds: ids },
          });
        } else {
          await api.request(imagePath, 'delete', {
            params: { ...params, imageId: ids[0] },
            headers,
          });
        }
        setSelected((current) => current.filter((id) => !ids.includes(id)));
      },
      ids.length === 1 ? 'Image deleted.' : `${ids.length} images deleted.`,
    );
  }

  return (
    <section
      id="images"
      aria-labelledby="product-images-title"
      className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="product-images-title" className="font-semibold">
          Product images
        </h2>
        <p className="text-sm text-gray-600">
          {images.length} of {maxImages} images
        </p>
      </div>
      {!archived && !images.length && (
        <p className="text-sm text-gray-600">
          Upload a product photo to show it on your storefront. The first image
          is the one shoppers see in the catalog.
        </p>
      )}
      {!archived && (
        <form
          onSubmit={upload}
          className="space-y-3 rounded-xl border border-gray-200 p-4"
        >
          <fieldset
            className="space-y-3"
            disabled={disabled || remaining === 0}
          >
            <Field className="sm:max-w-md">
              <FieldLabel>Choose images</FieldLabel>
              <Input
                type="file"
                aria-describedby="product-image-upload-limits"
                multiple
                accept={imageTypes.join(',')}
                onChange={(event) => {
                  setFiles(Array.from(event.currentTarget.files ?? []));
                  setUploadError(undefined);
                }}
              />
              <p
                id="product-image-upload-limits"
                className="text-sm text-gray-600"
              >
                JPEG, PNG, or WebP. Under 5 MiB per file.
              </p>
            </Field>
            {files.length > 0 && (
              <ul
                aria-label="Selected files"
                className="list-disc space-y-1 pl-5 text-sm text-gray-700"
              >
                {files.map((file, index) => (
                  <li key={`${index}-${file.name}`} className="break-all">
                    {file.name}
                  </li>
                ))}
              </ul>
            )}
            {files.length === 1 && (
              <Field className="sm:max-w-md">
                <FieldLabel>Upload alt text (optional)</FieldLabel>
                <Input name="altText" maxLength={maxAltLength} />
              </Field>
            )}
            <Button type="submit" disabled={!files.length}>
              {files.length === 1 ? 'Upload image' : 'Upload images'}
            </Button>
          </fieldset>
          <FieldError>{uploadError}</FieldError>
        </form>
      )}
      {archived && !images.length && (
        <p className="text-sm text-gray-600">No images in this gallery.</p>
      )}
      {!archived && images.length > 0 && (
        <Button
          type="button"
          variant="outline"
          disabled={disabled || !selectedIds.length}
          onClick={() => setDeletion({ ids: selectedIds, bulk: true })}
        >
          Delete selected
          {selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
        </Button>
      )}
      <ol className="divide-y divide-gray-200 rounded-xl border-gray-200 not-empty:border">
        {images.map(({ id, publicUrl, altText, width, height }, index) => (
          <li key={id} className="flex flex-wrap items-start gap-4 p-4">
            {!archived && (
              <input
                type="checkbox"
                aria-label={`Select image ${index + 1}`}
                className="mt-1 accent-brand-600"
                disabled={disabled}
                checked={selectedIds.includes(id)}
                onChange={({ currentTarget: { checked } }) =>
                  setSelected((current) =>
                    checked
                      ? [...current, id]
                      : current.filter((item) => item !== id),
                  )
                }
              />
            )}
            <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-gray-100 text-center text-xs text-gray-600">
              {publicUrl ? (
                <Image
                  src={publicUrl}
                  alt={altText ?? ''}
                  fill
                  unoptimized
                  className="object-contain"
                />
              ) : (
                'No preview'
              )}
            </div>
            <div className="min-w-40 flex-1 space-y-2">
              <p className="text-sm font-medium text-gray-800">
                Image {index + 1}
                {index === 0 ? ' · Cover' : ''}
              </p>
              <p className="text-sm text-gray-600">
                {width} × {height}
              </p>
              {archived ? (
                altText && (
                  <p className="break-words text-sm text-gray-600">{altText}</p>
                )
              ) : (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    const altText =
                      String(
                        new FormData(event.currentTarget).get('altText'),
                      ).trim() || null;
                    save(
                      () =>
                        api.request(imagePath, 'patch', {
                          params: { ...params, imageId: id },
                          headers,
                          body: { altText },
                        }),
                      'Alt text saved.',
                    );
                  }}
                >
                  <fieldset
                    className="flex flex-wrap items-end gap-2"
                    disabled={disabled}
                  >
                    <Field className="w-full sm:max-w-xs">
                      <FieldLabel>Alt text for image {index + 1}</FieldLabel>
                      <Input
                        key={altText}
                        name="altText"
                        defaultValue={altText ?? ''}
                        maxLength={maxAltLength}
                      />
                    </Field>
                    <Button type="submit" variant="outline">
                      Save alt text
                    </Button>
                  </fieldset>
                </form>
              )}
            </div>
            {!archived && (
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Move image ${index + 1} up`}
                  disabled={disabled || index === 0}
                  onClick={() => move(index, -1)}
                >
                  Move up
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Move image ${index + 1} down`}
                  disabled={disabled || index === images.length - 1}
                  onClick={() => move(index, 1)}
                >
                  Move down
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`Delete image ${index + 1}`}
                  disabled={disabled}
                  onClick={() => setDeletion({ ids: [id], bulk: false })}
                >
                  Delete
                </Button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {(pending || feedback || reload) && (
        <div className="sticky bottom-3 z-10 space-y-2 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
          {pending && (
            <p role="status" className="text-sm text-gray-700">
              Updating gallery…
            </p>
          )}
          {feedback}
          {reload && (
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={reload}
            >
              Reload gallery
            </Button>
          )}
        </div>
      )}
      <AlertDialog.Root
        open={Boolean(deletion)}
        onOpenChange={(open) => !open && setDeletion(undefined)}
      >
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
          <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-1/2 space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <AlertDialog.Title className="font-semibold">
              {deletion?.ids.length === 1
                ? 'Delete image?'
                : `Delete ${deletion?.ids.length} images?`}
            </AlertDialog.Title>
            <AlertDialog.Description className="text-sm text-gray-600">
              The selected images will be permanently removed from the Product
              gallery.
            </AlertDialog.Description>
            <div className="flex flex-wrap justify-end gap-2">
              <AlertDialog.Close
                render={<Button type="button" variant="outline" />}
              >
                Cancel
              </AlertDialog.Close>
              <Button
                type="button"
                variant="destructive"
                disabled={disabled}
                onClick={remove}
              >
                Delete permanently
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </section>
  );
}
