import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InventoryPolicy } from '@/common/enums';
import type { ActiveStoreContext } from '@/common/guards/active-store.guard';
import { createCatalogSlug } from '@/common/utils';
import { SlugConflictError } from '@/common/errors/slug-conflict.error';
import { ProductLimitExceededError } from '@/common/errors/product-limit-exceeded.error';
import {
  CategoryAssignmentNotFoundError,
  ProductLifecycleConflictError,
  StoreLifecycleConflictError,
} from '@/common/errors';
import {
  CreateProductDto,
  CreateProductSetupDto,
  UpdateProductDto,
  UpdateProductStatusDto,
  ReplaceProductCategoriesDto,
} from '../dto';
import type { ApiListQueryInput } from '@/common/api-query';
import {
  PRODUCTS_REPOSITORY,
  type CreateProductSetupInput,
  type IProductsRepository,
} from '../interfaces/repos';
import {
  SUBSCRIPTIONS_REPOSITORY,
  type ISubscriptionsRepository,
} from '@/modules/subscriptions/interfaces/repos';
import { resolvePlanLimit } from '@/modules/subscriptions/domain/plan-limit';
import { isUsdCurrency } from '@/common/commerce/currency';
import type { SelectCatalogCategoryDto } from '../dto/request/select-catalog-category.dto';

@Injectable()
export class ProductsService {
  constructor(
    @Inject(PRODUCTS_REPOSITORY)
    private readonly productsRepository: IProductsRepository,
    @Inject(SUBSCRIPTIONS_REPOSITORY)
    private readonly subscriptionsRepository: ISubscriptionsRepository,
  ) {}

  async createProduct(dto: CreateProductDto, store: ActiveStoreContext) {
    const productLimit = await this.getProductLimit(store.storeId);
    const slug = dto.slug ?? this.generateSlug(dto.name);

    try {
      const product = await this.productsRepository.create(
        store.storeId,
        {
          name: dto.name,
          slug,
          description: dto.description ?? null,
          categoryIds: [],
          catalogCategoryId: dto.catalogCategoryId,
          genderValueId: dto.genderValueId,
          ageGroupValueId: dto.ageGroupValueId,
        },
        productLimit,
      );
      return product;
    } catch (err) {
      if (err instanceof SlugConflictError) {
        throw new ConflictException(this.buildSlugConflictMessage(dto));
      }
      if (err instanceof ProductLimitExceededError) {
        throw new ForbiddenException(
          `Your plan allows ${err.limit} Products; you currently have ${err.usage}. Archive Products or upgrade your plan to create another.`,
        );
      }
      this.rethrowCategoryAssignmentError(err);
    }
  }

  async createProductSetup(
    dto: CreateProductSetupDto,
    store: ActiveStoreContext,
  ) {
    this.assertUsdPriceWrites(store.currency);
    const productLimit = await this.getProductLimit(store.storeId);
    const input = this.toCreateProductSetupInput(dto);

    try {
      return this.productsRepository.createSetup(
        store.storeId,
        input,
        productLimit,
      );
    } catch (err) {
      if (err instanceof SlugConflictError) {
        throw new ConflictException(this.buildSlugConflictMessage(dto));
      }
      if (err instanceof ProductLimitExceededError) {
        throw new ForbiddenException(
          `Your plan allows ${err.limit} Products; you currently have ${err.usage}. Archive Products or upgrade your plan to create another.`,
        );
      }
      if (err instanceof ProductLifecycleConflictError) {
        throw new ConflictException(err.message);
      }
      this.rethrowCategoryAssignmentError(err);
    }
  }

  private toCreateProductSetupInput(
    dto: CreateProductSetupDto,
  ): CreateProductSetupInput {
    return {
      name: dto.name,
      slug: dto.slug ?? this.generateSlug(dto.name),
      description: dto.description ?? null,
      categoryIds: [],
      catalogCategoryId: dto.catalogCategoryId,
      genderValueId: dto.genderValueId,
      ageGroupValueId: dto.ageGroupValueId,
      options: (dto.options ?? []).map((option) => ({
        clientKey: option.key,
        catalogOptionId: option.catalogOptionId,
        values: option.values.map((value) => ({
          clientKey: value.key,
          catalogValueId: value.catalogValueId,
        })),
      })),
      variants: dto.variants.map((variant) =>
        this.toCreateProductSetupVariantInput(variant),
      ),
    };
  }

  private toCreateProductSetupVariantInput(
    variant: CreateProductSetupDto['variants'][number],
  ): CreateProductSetupInput['variants'][number] {
    this.assertValidProductSetupVariant(variant);
    const inventoryPolicy = variant.inventoryPolicy ?? InventoryPolicy.TRACKED;

    return {
      optionValueClientKeys: variant.optionValueKeys ?? [],
      price: variant.price,
      compareAtPrice: variant.compareAtPrice ?? null,
      weightGrams: variant.weightGrams ?? null,
      inventoryPolicy,
      onHand:
        inventoryPolicy === InventoryPolicy.TRACKED ? variant.onHand! : null,
    };
  }

  private assertValidProductSetupVariant(
    variant: CreateProductSetupDto['variants'][number],
  ) {
    const inventoryPolicy = variant.inventoryPolicy ?? InventoryPolicy.TRACKED;
    if (
      variant.compareAtPrice != null &&
      variant.compareAtPrice <= variant.price
    ) {
      throw new BadRequestException(
        'compareAtPrice must be greater than price.',
      );
    }
    if (inventoryPolicy === InventoryPolicy.TRACKED && variant.onHand == null) {
      throw new BadRequestException(
        'onHand is required for tracked inventory.',
      );
    }
    if (
      inventoryPolicy === InventoryPolicy.UNTRACKED &&
      variant.onHand != null
    ) {
      throw new BadRequestException(
        'onHand must be omitted for untracked inventory.',
      );
    }
  }

  async getProduct(productId: string, store: ActiveStoreContext) {
    const product = await this.productsRepository.findOne(
      store.storeId,
      productId,
    );
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async listProducts(query: ApiListQueryInput, store: ActiveStoreContext) {
    return this.productsRepository.findPage(store.storeId, query);
  }

  async updateProduct(
    productId: string,
    dto: UpdateProductDto,
    store: ActiveStoreContext,
  ) {
    const product = await this.productsRepository.update(
      store.storeId,
      productId,
      dto,
    );
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async archiveProduct(productId: string, store: ActiveStoreContext) {
    try {
      const product = await this.productsRepository.archive(
        store.storeId,
        productId,
      );
      if (!product) throw new NotFoundException('Product not found');
      return product;
    } catch (error) {
      if (error instanceof StoreLifecycleConflictError) {
        throw new ForbiddenException(
          'The Store is no longer active and cannot be modified.',
        );
      }
      throw error;
    }
  }

  async updateProductStatus(
    productId: string,
    dto: UpdateProductStatusDto,
    store: ActiveStoreContext,
  ) {
    try {
      const product = await this.productsRepository.transitionStatus(
        store.storeId,
        productId,
        dto.status,
      );
      if (!product) throw new NotFoundException('Product not found');
      return product;
    } catch (error) {
      if (error instanceof StoreLifecycleConflictError) {
        throw new ForbiddenException(
          'The Store is no longer active and cannot be modified.',
        );
      }
      if (error instanceof ProductLifecycleConflictError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  async replaceProductCategories(
    productId: string,
    dto: ReplaceProductCategoriesDto,
    store: ActiveStoreContext,
  ) {
    try {
      const product = await this.productsRepository.replaceCategories(
        store.storeId,
        productId,
        dto.categoryIds,
        dto.expectedVersion,
      );
      if (!product) throw new NotFoundException('Product not found');
      return product;
    } catch (error) {
      if (error instanceof StoreLifecycleConflictError) {
        throw new ForbiddenException(
          'The Store is no longer active and cannot be modified.',
        );
      }
      if (error instanceof ProductLifecycleConflictError) {
        throw new ConflictException(error.message);
      }
      this.rethrowCategoryAssignmentError(error);
    }
  }

  async selectCatalogCategory(
    productId: string,
    { id, expectedVersion, ...audience }: SelectCatalogCategoryDto,
    store: ActiveStoreContext,
  ) {
    try {
      const product = await this.productsRepository.selectCatalogCategory(
        store.storeId,
        productId,
        id,
        expectedVersion,
        audience,
      );
      if (!product) throw new NotFoundException('Product not found');
      return product;
    } catch (error) {
      if (error instanceof StoreLifecycleConflictError) {
        throw new ForbiddenException(error.message);
      }
      if (error instanceof ProductLifecycleConflictError)
        throw new ConflictException(error.message);
      throw error;
    }
  }

  private generateSlug(name: string) {
    const slug = createCatalogSlug(name);

    if (!slug) {
      throw new BadRequestException(
        'Product name must contain at least one letter or number.',
      );
    }

    return slug;
  }

  private assertUsdPriceWrites(currency: string): void {
    if (!isUsdCurrency(currency)) {
      throw new ConflictException(
        'New Product prices require a Store migrated to USD.',
      );
    }
  }

  private rethrowCategoryAssignmentError(error: unknown): never {
    if (error instanceof CategoryAssignmentNotFoundError) {
      throw new NotFoundException('One or more Categories were not found.');
    }
    throw error;
  }

  private async getProductLimit(storeId: string): Promise<number> {
    const resolution = resolvePlanLimit(
      await this.subscriptionsRepository.findCurrentPlanEntitlementByStoreId(
        storeId,
      ),
      'products',
    );
    if (resolution.kind === 'subscription-required') {
      throw new ForbiddenException(
        'An active or trial subscription is required to create Products.',
      );
    }
    if (resolution.kind === 'limit-missing') {
      throw new ForbiddenException(
        'Your plan does not include a Product limit.',
      );
    }
    return resolution.limit;
  }

  private buildSlugConflictMessage(dto: CreateProductDto): string {
    return dto.slug
      ? `The slug "${dto.slug}" is already taken. Please choose a different slug.`
      : `A product named "${dto.name}" already exists. Please choose a different name or a custom slug.`;
  }
}
