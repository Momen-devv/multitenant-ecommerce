'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';
import { api } from '@/lib/api/client';
import { catalogCategoryPath, type SharedCatalog } from '@/lib/shared-catalog';
import { ConfirmationDialog } from './confirmation-dialog';
import { Button } from './ui/button';

const control = 'w-full rounded-lg border border-gray-300 bg-white p-2 text-sm';
const panel = 'space-y-4 rounded-xl border border-gray-200 bg-white p-5';
const label = 'block space-y-1 text-sm font-medium';

function NameForm({
  labelText,
  initialName,
  action,
  children,
  save,
}: {
  labelText: string;
  initialName?: string;
  action: string;
  children?: ReactNode;
  save: (name: string, form: FormData) => Promise<boolean>;
}) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name')).trim();
    if (name && (await save(name, data)) && initialName === undefined)
      form.reset();
  }

  return (
    <form className="space-y-2" onSubmit={submit}>
      <label className={label}>
        {labelText}
        <input
          className={control}
          name="name"
          defaultValue={initialName}
          maxLength={100}
          required
        />
      </label>
      {children}
      <Button type="submit" variant="outline">
        {action}
      </Button>
    </form>
  );
}

export function PlatformCatalog({ catalog }: { catalog: SharedCatalog }) {
  const router = useRouter();
  const [categoryId, setCategoryId] = useState('');
  const [optionId, setOptionId] = useState('');
  const [valueId, setValueId] = useState('');
  const [allowedId, setAllowedId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: string;
    error?: boolean;
  }>();
  const categories = catalog.categories
    .map((category) => ({
      ...category,
      path: catalogCategoryPath(category, catalog.categories),
    }))
    .sort((a, b) => a.path.localeCompare(b.path));
  const category = categories.find(({ id }) => id === categoryId);
  const isLeaf =
    category && !categories.some(({ parentId }) => parentId === category.id);
  const option = catalog.options.find(({ id }) => id === optionId);
  const value = option?.values.find(({ id }) => id === valueId);
  const availableOptions = catalog.options.filter(
    ({ id }) => !category?.optionIds.includes(id),
  );

  async function save(write: () => Promise<unknown>, message: string) {
    setPending(true);
    setFeedback(undefined);
    try {
      await write();
      setFeedback({ message });
      router.refresh();
      return true;
    } catch (error) {
      setFeedback({
        message:
          error instanceof Error
            ? error.message
            : 'The catalog could not be saved.',
        error: true,
      });
      return false;
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && !confirmDelete && (
        <p
          role={feedback.error ? 'alert' : 'status'}
          className={feedback.error ? 'text-red-700' : 'text-green-700'}
        >
          {feedback.message}
        </p>
      )}
      <fieldset
        disabled={pending}
        className="grid items-start gap-4 lg:grid-cols-2"
      >
        <section className={panel}>
          <h2 className="font-semibold">Categories</h2>
          <NameForm
            labelText="Category name"
            action="Create category"
            save={(name, data) =>
              save(
                () =>
                  api.request('/api/v1/platform/catalog/categories', 'post', {
                    body: {
                      name,
                      parentId: String(data.get('parentId')) || undefined,
                    },
                  }),
                'Category created.',
              )
            }
          >
            <label className={label}>
              Parent category
              <select className={control} name="parentId">
                <option value="">Top level</option>
                {categories.map(({ id, path }) => (
                  <option key={id} value={id}>
                    {path}
                  </option>
                ))}
              </select>
            </label>
          </NameForm>
          <div className="space-y-3 border-t border-gray-200 pt-4">
            <label className={label}>
              Category to edit
              <select
                className={control}
                value={categoryId}
                onChange={(event) => {
                  setCategoryId(event.target.value);
                  setAllowedId('');
                }}
              >
                <option value="">Choose a category</option>
                {categories.map(({ id, path }) => (
                  <option key={id} value={id}>
                    {path}
                  </option>
                ))}
              </select>
            </label>
            {category && (
              <>
                <NameForm
                  key={`${category.id}/${category.name}`}
                  labelText="Category name"
                  initialName={category.name}
                  action="Save category name"
                  save={(name) =>
                    save(
                      () =>
                        api.request(
                          '/api/v1/platform/catalog/categories/{id}',
                          'patch',
                          { params: { id: category.id }, body: { name } },
                        ),
                      'Category renamed.',
                    )
                  }
                />
                {isLeaf && (
                  <>
                    <p className="text-sm text-gray-600">
                      Options:{' '}
                      {catalog.options
                        .filter(({ id }) => category.optionIds.includes(id))
                        .map(({ name }) => name)
                        .join(', ') || 'None'}
                    </p>
                    <form
                      className="space-y-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!allowedId) return;
                        void save(
                          () =>
                            api.request(
                              '/api/v1/platform/catalog/categories/{id}/options',
                              'put',
                              {
                                params: { id: category.id },
                                body: { id: allowedId },
                              },
                            ),
                          'Option added to category.',
                        ).then((saved) => {
                          if (saved) setAllowedId('');
                        });
                      }}
                    >
                      <label className={label}>
                        Available options
                        <select
                          className={control}
                          value={allowedId}
                          onChange={(event) => setAllowedId(event.target.value)}
                          required
                        >
                          <option value="">Choose an option</option>
                          {availableOptions.map(({ id, name }) => (
                            <option key={id} value={id}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <Button
                        type="submit"
                        variant="outline"
                        disabled={!allowedId}
                      >
                        Add option to category
                      </Button>
                    </form>
                  </>
                )}
                <Button
                  type="button"
                  variant="destructive"
                  disabled={!isLeaf}
                  onClick={() => {
                    setFeedback(undefined);
                    setConfirmDelete(true);
                  }}
                >
                  Delete category
                </Button>
                {!isLeaf && (
                  <p className="text-sm text-gray-600">
                    Delete this category’s subcategories first.
                  </p>
                )}
              </>
            )}
          </div>
        </section>
        <section className={panel}>
          <h2 className="font-semibold">Options and values</h2>
          <NameForm
            labelText="Option name"
            action="Create option"
            save={(name) =>
              save(
                () =>
                  api.request('/api/v1/platform/catalog/options', 'post', {
                    body: { name },
                  }),
                'Option created.',
              )
            }
          />
          <div className="space-y-3 border-t border-gray-200 pt-4">
            <label className={label}>
              Option to edit
              <select
                className={control}
                value={optionId}
                onChange={(event) => {
                  setOptionId(event.target.value);
                  setValueId('');
                }}
              >
                <option value="">Choose an option</option>
                {catalog.options.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            {option && (
              <>
                <NameForm
                  key={`${option.id}/${option.name}`}
                  labelText="Option name"
                  initialName={option.name}
                  action="Save option name"
                  save={(name) =>
                    save(
                      () =>
                        api.request(
                          '/api/v1/platform/catalog/options/{id}',
                          'patch',
                          { params: { id: option.id }, body: { name } },
                        ),
                      'Option renamed.',
                    )
                  }
                />
                <NameForm
                  labelText="New value"
                  action="Add value"
                  save={(name) =>
                    save(
                      () =>
                        api.request(
                          '/api/v1/platform/catalog/options/{id}/values',
                          'post',
                          { params: { id: option.id }, body: { name } },
                        ),
                      'Value created.',
                    )
                  }
                />
                <label className={label}>
                  Value to edit
                  <select
                    className={control}
                    value={valueId}
                    onChange={(event) => setValueId(event.target.value)}
                  >
                    <option value="">Choose a value</option>
                    {option.values.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                {value && (
                  <NameForm
                    key={`${value.id}/${value.name}`}
                    labelText="Value name"
                    initialName={value.name}
                    action="Save value name"
                    save={(name) =>
                      save(
                        () =>
                          api.request(
                            '/api/v1/platform/catalog/values/{id}',
                            'patch',
                            { params: { id: value.id }, body: { name } },
                          ),
                        'Value renamed.',
                      )
                    }
                  />
                )}
              </>
            )}
          </div>
        </section>
      </fieldset>
      {confirmDelete && category && (
        <ConfirmationDialog
          title="Delete category?"
          description={`“${category.path}” will be removed from the shared catalog and from store category pickers.`}
          label="Delete category"
          busy={pending}
          error={feedback?.error ? feedback.message : ''}
          onClose={() => {
            setFeedback(undefined);
            setConfirmDelete(false);
          }}
          onSubmit={async (event) => {
            event.preventDefault();
            const deleted = await save(
              () =>
                api.request(
                  '/api/v1/platform/catalog/categories/{id}',
                  'delete',
                  {
                    params: { id: category.id },
                  },
                ),
              'Category deleted.',
            );
            if (deleted) {
              setCategoryId('');
              setAllowedId('');
              setConfirmDelete(false);
            }
          }}
        />
      )}
    </div>
  );
}
