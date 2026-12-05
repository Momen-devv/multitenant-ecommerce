'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { api, ApiError } from '@/lib/api/client';
import type { ManagedCategory } from '@/lib/api/contracts';
import { cn } from '@/lib/utils';
import { categoryHref } from '@/storefront/product-display';
import { CategoryEditor, type CategoryFields } from './category-editor';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHeader, TableRow } from './ui/table';

const actions = {
  publish: {
    label: 'Publish',
    description:
      'This Category will appear on the storefront once it contains a published Product.',
  },
  unpublish: {
    label: 'Unpublish',
    description:
      'Return this Category to draft and remove it from the storefront.',
  },
  archive: {
    label: 'Archive',
    description:
      'Remove this Category from the storefront and the active Category list. Archiving is permanent.',
  },
} as const;

const statusStyles = {
  draft: 'bg-gray-100 text-gray-700',
  published: 'bg-success-50 text-success-700',
  archived: 'bg-gray-100 text-gray-700',
};

const cell = 'px-4 py-3 sm:px-6';

export function ManageCategories({
  categories,
  storeId,
  storeSlug,
}: {
  categories: ManagedCategory[];
  storeId: string;
  storeSlug: string;
}) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState<{
    category: ManagedCategory | null;
  } | null>(null);
  const [confirmation, setConfirmation] = useState<{
    category: ManagedCategory;
    action: keyof typeof actions;
  } | null>(null);
  const [order, setOrder] = useState<ManagedCategory[] | null>(null);
  const busy = pending || refreshing;
  const rows = order ?? categories;
  const orderChanged = order?.some(
    (category, index) => category.id !== categories[index]?.id,
  );

  function clearFeedback() {
    setError('');
    setNotice('');
  }

  async function run(operation: () => Promise<unknown>) {
    if (busy) return;
    clearFeedback();
    setPending(true);
    try {
      await operation();
    } catch (failure) {
      setError(
        failure instanceof ApiError
          ? failure.message
          : 'The Category request failed. Try again.',
      );
    } finally {
      setPending(false);
    }
  }

  function refresh(message: string) {
    setNotice(message);
    startRefresh(() => router.refresh());
  }

  function edit(categoryId: string) {
    void run(async () => {
      const { body } = await api.request(
        '/api/v1/categories/{categoryId}',
        'get',
        {
          params: { categoryId },
        },
      );
      if (body.data?.storeId !== storeId)
        throw new Error('Category unavailable.');
      setEditor({ category: body.data });
    });
  }

  function save(fields: CategoryFields) {
    if (!editor) return;
    const { category } = editor;
    const { name, slug, description } = fields;
    if (!name) {
      setError('Enter a Category name.');
      return;
    }
    void run(async () => {
      if (category) {
        await api.request('/api/v1/categories/{categoryId}', 'patch', {
          params: { categoryId: category.id },
          body: {
            name,
            description,
            slug: category.status === 'draft' ? slug : undefined,
            expectedVersion: category.version,
          },
        });
      } else {
        await api.request('/api/v1/categories', 'post', {
          body: { name, description, slug: slug || undefined },
        });
      }
      setEditor(null);
      refresh(category ? 'Category updated.' : 'Category draft created.');
    });
  }

  function confirm() {
    if (!confirmation) return;
    const { category, action } = confirmation;
    const params = { categoryId: category.id };
    const expectedVersion = category.version;
    void run(async () => {
      if (action === 'archive') {
        await api.request('/api/v1/categories/{categoryId}', 'delete', {
          params,
          body: { expectedVersion },
        });
      } else {
        await api.request('/api/v1/categories/{categoryId}/status', 'patch', {
          params,
          body: {
            status: action === 'publish' ? 'published' : 'draft',
            expectedVersion,
          },
        });
      }
      setConfirmation(null);
      refresh(
        `${category.name} ${action === 'unpublish' ? 'returned to draft' : action === 'archive' ? 'archived' : 'published'}.`,
      );
    });
  }

  function move(index: number, direction: -1 | 1) {
    if (!order) return;
    const destination = index + direction;
    const next = [...order];
    [next[index], next[destination]] = [next[destination], next[index]];
    setOrder(next);
  }

  function saveOrder() {
    if (!order || !orderChanged) return;
    void run(async () => {
      await api.request('/api/v1/categories/reorder', 'put', {
        body: {
          categories: order.map(({ id, version }) => ({
            id,
            expectedVersion: version,
          })),
        },
      });
      setOrder(null);
      refresh('Category order saved.');
    });
  }

  return (
    <>
      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
          <p className="text-sm text-gray-600">
            {order
              ? 'Move Categories into the order you want on the storefront.'
              : `${categories.length} active ${categories.length === 1 ? 'Category' : 'Categories'}`}
          </p>
          <div className="flex flex-wrap gap-2">
            {order ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setOrder(null);
                    clearFeedback();
                    startRefresh(() => router.refresh());
                  }}
                  disabled={busy}
                >
                  Cancel reorder
                </Button>
                <Button onClick={saveOrder} disabled={busy || !orderChanged}>
                  Save order
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    clearFeedback();
                    setOrder(categories);
                  }}
                  disabled={busy || categories.length < 2}
                >
                  Reorder
                </Button>
                <Button
                  onClick={() => {
                    clearFeedback();
                    setEditor({ category: null });
                  }}
                  disabled={busy}
                >
                  New Category
                </Button>
              </>
            )}
          </div>
        </div>
        {notice && (
          <p role="status" className="px-4 pb-4 text-sm text-gray-700 sm:px-6">
            {notice}
          </p>
        )}
        {error && !editor && !confirmation && (
          <p role="alert" className="px-4 pb-4 text-sm text-red-600 sm:px-6">
            {error}
          </p>
        )}
        <div className="overflow-x-auto">
          <Table className="text-left text-sm">
            <TableHeader className="border-y border-gray-200 bg-gray-50 text-gray-600">
              <TableRow>
                {[
                  'Name',
                  'Slug',
                  'Position',
                  'Status',
                  order ? 'Move' : 'Actions',
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    isHeader
                    scope="col"
                    className={cn(cell, 'font-medium')}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100">
              {rows.map((category, index) => (
                <TableRow key={category.id}>
                  <TableCell
                    isHeader
                    scope="row"
                    className={cn(cell, 'font-medium')}
                  >
                    {category.name}
                  </TableCell>
                  <TableCell className={cn(cell, 'text-gray-600')}>
                    {category.slug}
                  </TableCell>
                  <TableCell className={cn(cell, 'tabular-nums')}>
                    {order ? index : category.position}
                  </TableCell>
                  <TableCell className={cell}>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-medium capitalize',
                        statusStyles[category.status],
                      )}
                    >
                      {category.status}
                    </span>
                  </TableCell>
                  <TableCell className={cell}>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      {order ? (
                        <>
                          <Button
                            size="xs"
                            variant="outline"
                            aria-label={`Move ${category.name} up`}
                            onClick={() => move(index, -1)}
                            disabled={busy || index === 0}
                          >
                            Up
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            aria-label={`Move ${category.name} down`}
                            onClick={() => move(index, 1)}
                            disabled={busy || index === rows.length - 1}
                          >
                            Down
                          </Button>
                        </>
                      ) : (
                        <>
                          {category.status === 'published' && (
                            <Link
                              href={categoryHref(storeSlug, category.slug)}
                              prefetch={false}
                              aria-label={`View ${category.name} on storefront`}
                              className="text-brand-600 hover:underline"
                            >
                              View
                            </Link>
                          )}
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => edit(category.id)}
                            disabled={busy}
                          >
                            Edit
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => {
                              clearFeedback();
                              setConfirmation({
                                category,
                                action:
                                  category.status === 'draft'
                                    ? 'publish'
                                    : 'unpublish',
                              });
                            }}
                            disabled={busy}
                          >
                            {category.status === 'draft'
                              ? 'Publish'
                              : 'Unpublish'}
                          </Button>
                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => {
                              clearFeedback();
                              setConfirmation({ category, action: 'archive' });
                            }}
                            disabled={busy}
                          >
                            Archive
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!rows.length && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className={cn(cell, 'py-8 text-center text-gray-600')}
                  >
                    No Categories yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {editor && (
        <CategoryEditor
          category={editor.category}
          busy={busy}
          error={error}
          onClose={() => {
            setEditor(null);
            setError('');
          }}
          onSave={save}
        />
      )}
      {confirmation && (
        <AlertDialog.Root
          open
          onOpenChange={(open) => {
            if (!open && !busy) {
              setConfirmation(null);
              if (error) startRefresh(() => router.refresh());
              setError('');
            }
          }}
        >
          <AlertDialog.Portal>
            <AlertDialog.Backdrop className="fixed inset-0 z-100 bg-black/50" />
            <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-101 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-theme-lg">
              <AlertDialog.Title className="text-lg font-semibold text-gray-900">
                {actions[confirmation.action].label}{' '}
                {confirmation.category.name}?
              </AlertDialog.Title>
              <AlertDialog.Description className="mt-2 text-sm text-gray-600">
                {actions[confirmation.action].description}
              </AlertDialog.Description>
              {error && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {error}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-2">
                <AlertDialog.Close
                  render={
                    <Button variant="outline" disabled={busy}>
                      Cancel
                    </Button>
                  }
                />
                <Button
                  variant={
                    confirmation.action === 'archive'
                      ? 'destructive'
                      : 'default'
                  }
                  onClick={confirm}
                  disabled={busy}
                >
                  {busy ? 'Saving…' : actions[confirmation.action].label}
                </Button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      )}
    </>
  );
}
