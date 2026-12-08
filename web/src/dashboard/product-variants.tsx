import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { api } from '@/lib/api/client';
import type { ManagedProduct, ManagedVariant } from '@/lib/api/contracts';
import { formatPrice } from '@/storefront/product-display';
import type { SaveCatalogChange } from './product-options';
import { Button } from './ui/button';
import { Field, FieldError, FieldLabel } from './ui/field';
import { Input } from './ui/input';

type Options = ManagedProduct['options'];
const maxVariants = 30;
const maxPrice = 202020.2;
const maxQuantity = 2147483647;
const selectStyle =
  'h-11 rounded-[10px] border border-gray-300 bg-white px-3 text-sm focus:border-brand-500';
const formStyle = 'space-y-3 border-t border-gray-200 pt-4';

function CombinationFields({
  options,
  variant,
}: {
  options: Options;
  variant?: ManagedVariant;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {options.map(({ id, name, values }) => (
        <Field key={id} controlId={`${variant?.id ?? 'new'}-${id}`}>
          <FieldLabel>{name}</FieldLabel>
          <select
            id={`${variant?.id ?? 'new'}-${id}`}
            name={id}
            required
            defaultValue={
              variant?.optionValues.find(({ optionId }) => optionId === id)
                ?.optionValueId ?? ''
            }
            className={selectStyle}
          >
            <option value="">Select a value</option>
            {values.map(({ id, value }) => (
              <option key={id} value={id}>
                {value}
              </option>
            ))}
          </select>
        </Field>
      ))}
    </div>
  );
}

function PriceFields({ variant }: { variant?: ManagedVariant }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Field>
        <FieldLabel>Price (USD)</FieldLabel>
        <Input
          name="price"
          type="number"
          required
          min="0.01"
          max={maxPrice}
          step="0.01"
          defaultValue={variant ? (variant.price / 100).toFixed(2) : ''}
        />
      </Field>
      <Field>
        <FieldLabel>Compare-at price (USD)</FieldLabel>
        <Input
          name="compareAtPrice"
          type="number"
          min="0.01"
          max={maxPrice}
          step="0.01"
          defaultValue={
            variant?.compareAtPrice != null
              ? (variant.compareAtPrice / 100).toFixed(2)
              : ''
          }
        />
      </Field>
      <Field>
        <FieldLabel>Weight (grams)</FieldLabel>
        <Input
          name="weightGrams"
          type="number"
          min={0}
          max={maxQuantity}
          step={1}
          defaultValue={variant?.weightGrams ?? ''}
        />
      </Field>
    </div>
  );
}

function readPrice(fields: FormData) {
  const compareAt = fields.get('compareAtPrice');
  const weight = fields.get('weightGrams');
  const price = Math.round(Number(fields.get('price')) * 100);
  const compareAtPrice = compareAt ? Math.round(Number(compareAt) * 100) : null;
  if (compareAtPrice !== null && compareAtPrice <= price) {
    throw new Error('Compare-at price must be greater than price.');
  }
  return { price, compareAtPrice, weightGrams: weight ? Number(weight) : null };
}

function InventoryFields({ variant }: { variant?: ManagedVariant }) {
  const policyId = useId();
  const [policy, setPolicy] = useState(variant?.inventoryPolicy ?? 'tracked');
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field controlId={policyId}>
        <FieldLabel>Inventory policy</FieldLabel>
        <select
          id={policyId}
          name="inventoryPolicy"
          className={selectStyle}
          value={policy}
          onChange={(event) =>
            setPolicy(
              event.target.value === 'untracked' ? 'untracked' : 'tracked',
            )
          }
        >
          <option value="tracked">Track inventory</option>
          <option value="untracked">Sell without tracking stock</option>
        </select>
      </Field>
      {policy === 'tracked' && (
        <Field>
          <FieldLabel>Units on hand</FieldLabel>
          <Input
            name="onHand"
            type="number"
            required
            min={variant?.reserved ?? 0}
            max={maxQuantity}
            step={1}
            defaultValue={variant?.onHand ?? 0}
          />
        </Field>
      )}
    </div>
  );
}

function readInventory(fields: FormData) {
  return fields.get('inventoryPolicy') === 'untracked'
    ? { inventoryPolicy: 'untracked' as const }
    : {
        inventoryPolicy: 'tracked' as const,
        onHand: Number(fields.get('onHand')),
      };
}

function VariantBarcode({
  productId,
  variant,
  storeId,
}: {
  productId: string;
  variant: ManagedVariant;
  storeId: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function download() {
    setPending(true);
    setError('');
    try {
      const { body } = await api.request(
        '/api/v1/products/{productId}/variants/{variantId}/barcode',
        'get',
        {
          params: { productId, variantId: variant.id },
          headers: { 'x-expected-store-id': storeId },
        },
      );
      if (!body.data?.barcode)
        throw new Error('The API did not return a barcode.');
      const link = document.createElement('a');
      link.href = `data:text/plain;charset=utf-8,${encodeURIComponent(body.data.barcode)}`;
      link.download = `barcode-${variant.id}.txt`;
      link.click();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Could not download the barcode.',
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={formStyle}>
      <h4 className="font-medium">Barcode</h4>
      <p className="text-sm text-gray-700">
        Code 128 data <code className="ml-2 break-all">{variant.barcode}</code>
      </p>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => void download()}
      >
        {pending ? 'Downloading…' : 'Download barcode text'}
      </Button>
      <FieldError>{error}</FieldError>
    </div>
  );
}

export function ProductVariants({
  product,
  storeId,
  currency,
  disabled,
  save,
  feedback,
}: {
  product: ManagedProduct;
  storeId: string;
  currency: string;
  disabled: boolean;
  save: SaveCatalogChange;
  feedback: ReactNode;
}) {
  const { options, variants } = product;
  const [createKey, setCreateKey] = useState(0);
  const draft = product.status === 'draft';
  const usd = currency.toLowerCase() === 'usd';
  const activeCount = variants.filter(
    ({ status }) => status === 'active',
  ).length;
  const missingValues = options.some(({ values }) => !values.length);
  const canCreate =
    draft &&
    usd &&
    !missingValues &&
    activeCount < maxVariants &&
    (options.length > 0 || activeCount === 0);
  const headers = { 'x-expected-store-id': storeId };

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const created = await save(
      () =>
        api.request('/api/v1/products/{productId}/variants', 'post', {
          params: { productId: product.id },
          headers,
          body: {
            ...readPrice(fields),
            ...readInventory(fields),
            optionValueIds: options.map(({ id }) => String(fields.get(id))),
          },
        }),
      'Variant added.',
    );
    if (created) setCreateKey((key) => key + 1);
  }

  return (
    <section
      id="variants"
      aria-labelledby="variants-title"
      className="scroll-mt-24 space-y-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
    >
      <h2 id="variants-title" className="font-semibold">
        Variants and inventory
      </h2>
      <p className="text-sm text-gray-600">
        {activeCount} of {maxVariants} active Variants
      </p>
      <p className="text-sm text-gray-600">
        {draft
          ? 'Create a Variant with one value per option, or a single default Variant for a Product without options.'
          : 'Add Variants and change their combinations while the Product is a draft.'}
      </p>
      {!usd && (
        <p className="text-sm text-gray-600">
          The Store must use USD to add Variants or change prices.
        </p>
      )}
      {draft && missingValues && (
        <p className="text-sm text-gray-600">
          Add a value to each option before choosing combinations.
        </p>
      )}
      <fieldset disabled={disabled} className="space-y-3">
        {!variants.length && (
          <p className="text-sm text-gray-600">This Product has no Variants.</p>
        )}
        {variants.map((variant) => {
          const params = { productId: product.id, variantId: variant.id };
          const expectedVersion = variant.version;
          const editable =
            product.status !== 'archived' && variant.status === 'active';
          const available = (variant.onHand ?? 0) - (variant.reserved ?? 0);
          const incomplete = variant.optionValues.length !== options.length;

          function submit(
            event: FormEvent<HTMLFormElement>,
            operation: (fields: FormData) => Promise<unknown>,
            notice: string,
          ) {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            void save(() => operation(fields), notice);
          }

          return (
            <details
              key={variant.id}
              className="rounded-lg border border-gray-200 p-4"
            >
              <summary className="cursor-pointer">
                <span className="ml-1 font-medium">{variant.title}</span>
                <span className="ml-2 text-sm text-gray-600">
                  {formatPrice(variant.price, currency)} ·{' '}
                  {variant.status === 'archived'
                    ? 'Archived'
                    : incomplete
                      ? 'Incomplete combination'
                      : variant.inventoryPolicy === 'untracked'
                        ? 'Stock untracked'
                        : `${available} available`}
                </span>
              </summary>
              <div className="mt-4 space-y-4">
                <p className="break-words text-sm text-gray-600">
                  SKU {variant.sku} · Version {expectedVersion}
                </p>
                {editable && (
                  <div key={expectedVersion} className="space-y-4">
                    {draft && options.length > 0 && !missingValues && (
                      <form
                        className={formStyle}
                        onSubmit={(event) =>
                          submit(
                            event,
                            (fields) =>
                              api.request(
                                '/api/v1/products/{productId}/variants/{variantId}/option-values',
                                'put',
                                {
                                  params,
                                  headers,
                                  body: {
                                    optionValueIds: options.map(({ id }) =>
                                      String(fields.get(id)),
                                    ),
                                  },
                                },
                              ),
                            'Combination saved.',
                          )
                        }
                      >
                        <h4 className="font-medium">Combination</h4>
                        <CombinationFields
                          options={options}
                          variant={variant}
                        />
                        <Button type="submit" variant="outline">
                          Save combination
                        </Button>
                      </form>
                    )}
                    {usd && (
                      <form
                        className={formStyle}
                        onSubmit={(event) =>
                          submit(
                            event,
                            (fields) =>
                              api.request(
                                '/api/v1/products/{productId}/variants/{variantId}',
                                'patch',
                                {
                                  params,
                                  headers,
                                  body: {
                                    ...readPrice(fields),
                                    expectedVersion,
                                  },
                                },
                              ),
                            'Variant details saved.',
                          )
                        }
                      >
                        <h4 className="font-medium">Pricing and weight</h4>
                        <PriceFields variant={variant} />
                        <Button type="submit" variant="outline">
                          Save Variant details
                        </Button>
                      </form>
                    )}
                    <form
                      className={formStyle}
                      onSubmit={(event) =>
                        submit(
                          event,
                          (fields) =>
                            api.request(
                              '/api/v1/products/{productId}/variants/{variantId}/inventory',
                              'patch',
                              {
                                params,
                                headers,
                                body: {
                                  ...readInventory(fields),
                                  expectedVersion,
                                },
                              },
                            ),
                          'Inventory saved.',
                        )
                      }
                    >
                      <h4 className="font-medium">Inventory</h4>
                      {variant.inventoryPolicy === 'tracked' && (
                        <p className="text-sm text-gray-600">
                          {variant.reserved ?? 0} reserved · {available}{' '}
                          available
                        </p>
                      )}
                      <InventoryFields variant={variant} />
                      <Button type="submit" variant="outline">
                        Save inventory
                      </Button>
                    </form>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        if (
                          !window.confirm(
                            `Permanently archive “${variant.title}” and remove it from sale?`,
                          )
                        )
                          return;
                        void save(
                          () =>
                            api.request(
                              '/api/v1/products/{productId}/variants/{variantId}',
                              'delete',
                              {
                                params,
                                headers,
                                body: { expectedVersion },
                              },
                            ),
                          'Variant archived.',
                        );
                      }}
                    >
                      Archive Variant
                    </Button>
                  </div>
                )}
                <VariantBarcode
                  productId={product.id}
                  variant={variant}
                  storeId={storeId}
                />
              </div>
            </details>
          );
        })}
        {canCreate && (
          <details className="rounded-lg border border-gray-200 p-4">
            <summary className="cursor-pointer font-medium">
              Add Variant
            </summary>
            <form
              key={createKey}
              onSubmit={(event) => void create(event)}
              className="mt-4 space-y-4"
            >
              {options.length > 0 && <CombinationFields options={options} />}
              <PriceFields />
              <InventoryFields />
              <Button type="submit">Create Variant</Button>
            </form>
          </details>
        )}
      </fieldset>
      {feedback}
    </section>
  );
}
