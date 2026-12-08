import type { FormEvent, ReactNode } from 'react';
import { api } from '@/lib/api/client';
import type { ManagedProduct } from '@/lib/api/contracts';
import { Button } from './ui/button';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';

const maxOptions = 3;
const maxValues = 10;

function TextForm({
  label,
  initialValue,
  button,
  save,
  children,
}: {
  label: string;
  initialValue?: string;
  button: string;
  save: (value: string) => Promise<boolean>;
  children?: ReactNode;
}) {
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = String(new FormData(form).get('text')).trim();
    if ((await save(value)) && initialValue === undefined) form.reset();
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <Field className="min-w-36 flex-1">
        <FieldLabel>{label}</FieldLabel>
        <Input
          name="text"
          required
          pattern={'.*\\S.*'}
          maxLength={100}
          defaultValue={initialValue}
        />
      </Field>
      <Button type="submit" variant="outline">
        {button}
      </Button>
      {children}
    </form>
  );
}

export type SaveCatalogChange = (
  operation: () => Promise<unknown>,
  notice: string,
) => Promise<boolean>;

export function ProductOptions({
  product,
  storeId,
  disabled,
  save,
  feedback,
}: {
  product: ManagedProduct;
  storeId: string;
  disabled: boolean;
  save: SaveCatalogChange;
  feedback: ReactNode;
}) {
  const { options, variants } = product;
  const draft = product.status === 'draft';
  const assigned = new Set(
    variants.flatMap(({ optionValues }) =>
      optionValues.map(({ optionValueId }) => optionValueId),
    ),
  );
  const headers = { 'x-expected-store-id': storeId };
  const productParams = { productId: product.id };

  return (
    <section
      id="options"
      aria-labelledby="options-title"
      className="scroll-mt-24 space-y-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
    >
      <h2 id="options-title" className="font-semibold">
        Options
      </h2>
      <p className="text-sm text-gray-600">
        {options.length} of {maxOptions} options · Up to {maxValues} values per
        option
      </p>
      <p className="text-sm text-gray-600">
        {draft
          ? 'Use unique names and values. Remove Variant assignments before deleting their options or values.'
          : 'Options and value order can be changed while the Product is a draft.'}
      </p>
      <fieldset disabled={disabled} className="space-y-4">
        {options.map(({ id: optionId, name, values }) => {
          const params = { ...productParams, optionId };

          function moveValue(index: number, offset: number) {
            const valueIds = values.map(({ id }) => id);
            const destination = index + offset;
            [valueIds[index], valueIds[destination]] = [
              valueIds[destination],
              valueIds[index],
            ];
            void save(
              () =>
                api.request(
                  '/api/v1/products/{productId}/options/{optionId}/values/order',
                  'put',
                  {
                    params,
                    headers,
                    body: { valueIds },
                  },
                ),
              'Value order saved.',
            );
          }

          return (
            <div
              key={optionId}
              className="space-y-4 rounded-lg border border-gray-200 p-4"
            >
              <h3 className="font-medium">{name}</h3>
              {!draft ? (
                <p className="text-sm text-gray-600">
                  {values.map(({ value }) => value).join(', ') || 'No values'}
                </p>
              ) : (
                <>
                  <TextForm
                    key={name}
                    label="Option name"
                    initialValue={name}
                    button="Rename option"
                    save={(name) =>
                      save(
                        () =>
                          api.request(
                            '/api/v1/products/{productId}/options/{optionId}',
                            'patch',
                            {
                              params,
                              headers,
                              body: { name },
                            },
                          ),
                        'Option renamed.',
                      )
                    }
                  >
                    <Button
                      type="button"
                      variant="outline"
                      disabled={values.some(({ id }) => assigned.has(id))}
                      onClick={() => {
                        if (
                          !window.confirm(
                            `Delete the “${name}” option and its values?`,
                          )
                        )
                          return;
                        void save(
                          () =>
                            api.request(
                              '/api/v1/products/{productId}/options/{optionId}',
                              'delete',
                              {
                                params,
                                headers,
                              },
                            ),
                          'Option deleted.',
                        );
                      }}
                    >
                      Delete option
                    </Button>
                  </TextForm>
                  <ol className="space-y-3">
                    {values.map(({ id: valueId, value }, index) => {
                      const valueParams = { ...params, valueId };
                      return (
                        <li key={valueId}>
                          <TextForm
                            key={value}
                            label={`${name} value ${index + 1}`}
                            initialValue={value}
                            button="Rename value"
                            save={(value) =>
                              save(
                                () =>
                                  api.request(
                                    '/api/v1/products/{productId}/options/{optionId}/values/{valueId}',
                                    'patch',
                                    {
                                      params: valueParams,
                                      headers,
                                      body: { value },
                                    },
                                  ),
                                'Value renamed.',
                              )
                            }
                          >
                            <Button
                              type="button"
                              variant="outline"
                              aria-label={`Move ${value} up`}
                              disabled={index === 0}
                              onClick={() => moveValue(index, -1)}
                            >
                              ↑
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              aria-label={`Move ${value} down`}
                              disabled={index === values.length - 1}
                              onClick={() => moveValue(index, 1)}
                            >
                              ↓
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              disabled={assigned.has(valueId)}
                              onClick={() => {
                                if (
                                  !window.confirm(
                                    `Delete the “${value}” value?`,
                                  )
                                )
                                  return;
                                void save(
                                  () =>
                                    api.request(
                                      '/api/v1/products/{productId}/options/{optionId}/values/{valueId}',
                                      'delete',
                                      {
                                        params: valueParams,
                                        headers,
                                      },
                                    ),
                                  'Value deleted.',
                                );
                              }}
                            >
                              Delete value
                            </Button>
                          </TextForm>
                        </li>
                      );
                    })}
                  </ol>
                  {values.length < maxValues && (
                    <TextForm
                      label={`New ${name} value`}
                      button="Add value"
                      save={(value) =>
                        save(
                          () =>
                            api.request(
                              '/api/v1/products/{productId}/options/{optionId}/values',
                              'post',
                              {
                                params,
                                headers,
                                body: { value },
                              },
                            ),
                          'Value added.',
                        )
                      }
                    />
                  )}
                </>
              )}
            </div>
          );
        })}
        {!options.length && (
          <p className="text-sm text-gray-600">This Product has no options.</p>
        )}
        {draft && options.length < maxOptions && (
          <TextForm
            label="New option name"
            button="Add option"
            save={(name) =>
              save(
                () =>
                  api.request('/api/v1/products/{productId}/options', 'post', {
                    params: productParams,
                    headers,
                    body: { name },
                  }),
                'Option added.',
              )
            }
          />
        )}
      </fieldset>
      {feedback}
    </section>
  );
}
