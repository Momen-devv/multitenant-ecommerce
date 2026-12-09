import { useId, type FormEvent, type ReactNode } from 'react';
import { api } from '@/lib/api/client';
import type { ManagedProduct } from '@/lib/api/contracts';
import type { CatalogChoice, CatalogOption } from '@/lib/shared-catalog';
import { Button } from './ui/button';
import { Field, FieldLabel } from './ui/field';

const maxOptions = 3;
const maxValues = 10;

function ChoiceForm({
  label,
  choices,
  button,
  save,
}: {
  label: string;
  choices: CatalogChoice[];
  button: string;
  save: (id: string) => Promise<boolean>;
}) {
  const controlId = useId();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const id = String(new FormData(form).get('choice'));
    if (id && (await save(id))) form.reset();
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
      <Field controlId={controlId} className="min-w-36 flex-1">
        <FieldLabel>{label}</FieldLabel>
        <select
          id={controlId}
          name="choice"
          required
          defaultValue=""
          className="rounded-lg border border-gray-300 bg-white p-2 text-sm"
        >
          <option value="" disabled>
            Choose an entry
          </option>
          {choices.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Button type="submit" variant="outline">
        {button}
      </Button>
    </form>
  );
}

export type SaveCatalogChange = (
  operation: () => Promise<unknown>,
  notice: string,
) => Promise<boolean>;

export function ProductOptions({
  product,
  catalogOptions,
  storeId,
  disabled,
  save,
  feedback,
}: {
  product: ManagedProduct;
  catalogOptions: CatalogOption[];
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
  const availableOptions = catalogOptions.filter(
    ({ id }) => !options.some((option) => option.catalogOptionId === id),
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
        {draft
          ? `${options.length} of ${maxOptions} options. Select up to ${maxValues} values per option.`
          : 'Return the product to draft to change its options.'}
      </p>
      <fieldset disabled={disabled} className="space-y-4">
        {options.map(({ id: optionId, name, catalogOptionId, values }) => {
          const params = { ...productParams, optionId };
          const catalogOption = catalogOptions.find(
            ({ id }) => id === catalogOptionId,
          );
          const unusedValues = (catalogOption?.values ?? []).filter(
            ({ id }) => !values.some((value) => value.catalogValueId === id),
          );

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
                  {!catalogOptionId && availableOptions.length > 0 && (
                    <ChoiceForm
                      label="Match this option to the catalog"
                      choices={availableOptions}
                      button="Link option"
                      save={(id) =>
                        save(
                          () =>
                            api.request(
                              '/api/v1/products/{productId}/options/{optionId}',
                              'patch',
                              {
                                params,
                                headers,
                                body: { id },
                              },
                            ),
                          'Option linked.',
                        )
                      }
                    />
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={values.some(({ id }) => assigned.has(id))}
                    onClick={() => {
                      if (
                        !window.confirm(
                          `Remove the "${name}" option and its values from this product?`,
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
                        'Option removed.',
                      );
                    }}
                  >
                    Remove option
                  </Button>
                  <ol className="space-y-3">
                    {values.map(
                      ({ id: valueId, value, catalogValueId }, index) => {
                        const valueParams = { ...params, valueId };
                        return (
                          <li
                            key={valueId}
                            className="space-y-2 border-t border-gray-200 pt-3"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="mr-auto text-sm">
                                {value}
                                {!catalogValueId && ' (legacy)'}
                              </span>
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
                                      `Remove "${value}" from this product?`,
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
                                    'Value removed.',
                                  );
                                }}
                              >
                                Remove value
                              </Button>
                            </div>
                            {unusedValues.length > 0 && (
                              <ChoiceForm
                                label={
                                  catalogValueId
                                    ? `Replace ${value}`
                                    : `Match ${value} to the catalog`
                                }
                                choices={unusedValues}
                                button="Select value"
                                save={(id) =>
                                  save(
                                    () =>
                                      api.request(
                                        '/api/v1/products/{productId}/options/{optionId}/values/{valueId}',
                                        'patch',
                                        {
                                          params: valueParams,
                                          headers,
                                          body: { id },
                                        },
                                      ),
                                    'Value selected.',
                                  )
                                }
                              />
                            )}
                          </li>
                        );
                      },
                    )}
                  </ol>
                  {values.length < maxValues && unusedValues.length > 0 && (
                    <ChoiceForm
                      label={`Available ${name} values`}
                      choices={unusedValues}
                      button="Add value"
                      save={(id) =>
                        save(
                          () =>
                            api.request(
                              '/api/v1/products/{productId}/options/{optionId}/values',
                              'post',
                              {
                                params,
                                headers,
                                body: { id },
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
        {draft &&
          options.length < maxOptions &&
          availableOptions.length > 0 && (
            <ChoiceForm
              label="Available options"
              choices={availableOptions}
              button="Add option"
              save={(id) =>
                save(
                  () =>
                    api.request(
                      '/api/v1/products/{productId}/options',
                      'post',
                      {
                        params: productParams,
                        headers,
                        body: { id },
                      },
                    ),
                  'Option added.',
                )
              }
            />
          )}
        {!options.length && !availableOptions.length && (
          <p className="text-sm text-gray-600">
            {product.catalogCategoryId
              ? 'This category has no variant options.'
              : 'Select a catalog category to see available options.'}
          </p>
        )}
      </fieldset>
      {feedback}
    </section>
  );
}
