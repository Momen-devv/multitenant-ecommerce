import type { ApiListQueryInput, CursorPage } from '@/common/api-query';
import type {
  Category,
  Product,
  ProductImage,
  ProductOption,
  ProductOptionValue,
  ProductVariant,
  ProductVariantOptionValue,
  Store,
} from '@/infrastructure/database/schema/schema.types';
import { InventoryPolicy, ProductStatus } from '@/common/enums';
import type { ProductAudience } from '../../domain/product-audience';

export type CreateProductInput = Pick<
  Product,
  'name' | 'slug' | 'description'
> &
  ProductAudience & {
    categoryIds: string[];
    catalogCategoryId?: string;
  };
export type UpdateProductInput = Partial<Pick<Product, 'name' | 'description'>>;
export type CreateProductSetupInput = CreateProductInput & {
  options: Array<{
    clientKey: string;
    catalogOptionId: string;
    values: Array<{ clientKey: string; catalogValueId: string }>;
  }>;
  variants: Array<{
    optionValueClientKeys: string[];
    price: number;
    compareAtPrice: number | null;
    weightGrams: number | null;
    inventoryPolicy: InventoryPolicy;
    onHand: number | null;
  }>;
};
export type ProductStatusTransition =
  | ProductStatus.DRAFT
  | ProductStatus.PUBLISHED;

export type ProductAggregate = Pick<
  Product,
  | 'id'
  | 'storeId'
  | 'name'
  | 'slug'
  | 'description'
  | 'catalogCategoryId'
  | 'genderValueId'
  | 'ageGroupValueId'
  | 'status'
  | 'publishedAt'
  | 'archivedAt'
  | 'version'
  | 'createdAt'
  | 'updatedAt'
> & {
  categories: Array<Pick<Category, 'id' | 'name' | 'slug' | 'status'>>;
  store: Pick<Store, 'defaultCurrency'> | null;
  images: Array<
    Pick<
      ProductImage,
      | 'id'
      | 'imageKey'
      | 'publicUrl'
      | 'altText'
      | 'width'
      | 'height'
      | 'mimeType'
      | 'byteSize'
      | 'position'
    >
  >;
  options: Array<
    Pick<ProductOption, 'id' | 'name' | 'position' | 'catalogOptionId'> & {
      values: Array<
        Pick<ProductOptionValue, 'id' | 'value' | 'position' | 'catalogValueId'>
      >;
    }
  >;
  variants: Array<
    Pick<
      ProductVariant,
      | 'id'
      | 'title'
      | 'sku'
      | 'barcode'
      | 'price'
      | 'compareAtPrice'
      | 'weightGrams'
      | 'status'
      | 'inventoryPolicy'
      | 'onHand'
      | 'reserved'
      | 'version'
    > & {
      optionValues: Array<
        Pick<ProductVariantOptionValue, 'optionId' | 'optionValueId'> & {
          optionValue: Pick<
            ProductOptionValue,
            'id' | 'value' | 'position'
          > | null;
        }
      >;
    }
  >;
};

export interface IProductsRepository {
  create(
    storeId: string,
    input: CreateProductInput,
    productLimit: number,
  ): Promise<Product>;
  createSetup(
    storeId: string,
    input: CreateProductSetupInput,
    productLimit: number,
  ): Promise<ProductAggregate>;
  findOne(
    storeId: string,
    productId: string,
  ): Promise<ProductAggregate | undefined>;
  findPage(
    storeId: string,
    input: ApiListQueryInput,
  ): Promise<CursorPage<Record<string, unknown>>>;
  update(
    storeId: string,
    productId: string,
    input: UpdateProductInput,
  ): Promise<Product | undefined>;
  archive(storeId: string, productId: string): Promise<Product | undefined>;
  transitionStatus(
    storeId: string,
    productId: string,
    status: ProductStatusTransition,
  ): Promise<Product | undefined>;
  selectCatalogCategory(
    storeId: string,
    productId: string,
    categoryId: string,
    expectedVersion: number,
    audience?: ProductAudience,
  ): Promise<ProductAggregate | undefined>;
  replaceCategories(
    storeId: string,
    productId: string,
    categoryIds: string[],
    expectedVersion: number,
  ): Promise<ProductAggregate | undefined>;
}
