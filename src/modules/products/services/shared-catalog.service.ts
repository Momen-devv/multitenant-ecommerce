import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, DrizzleQueryError, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DatabaseError } from 'pg';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import { createCatalogSlug, generateUUIDv7 } from '@/common/utils';
import {
  catalogCategories,
  catalogCategoryOptions,
  catalogOptions,
  catalogValues,
} from '@/infrastructure/database/schema/catalog.schema';
import { products } from '@/infrastructure/database/schema/products.schema';
import type * as schema from '@/infrastructure/database/schema/schema';
import {
  productAudienceOptions,
  type ProductAudience,
} from '../domain/product-audience';
import type {
  CreateCatalogCategoryDto,
  SharedCatalogDto,
} from '../dto/shared-catalog.dto';

type CatalogDb = NodePgDatabase<typeof schema>;
const audienceFields = Object.keys(
  productAudienceOptions,
) as (keyof ProductAudience)[];

export async function resolveProductAudience(
  db: CatalogDb,
  categoryId: string | undefined,
  selection: ProductAudience,
  previous?: ProductAudience,
) {
  const resolved: ProductAudience = {};
  for (const field of audienceFields) {
    const value = selection[field];
    const valueId = value === undefined ? previous?.[field] : value;
    resolved[field] = null;
    if (!valueId) continue;
    const optionId = productAudienceOptions[field];
    const [allowed] = categoryId
      ? await db
          .select({ id: catalogValues.id })
          .from(catalogCategoryOptions)
          .innerJoin(
            catalogValues,
            eq(catalogCategoryOptions.optionId, catalogValues.optionId),
          )
          .where(
            and(
              eq(catalogCategoryOptions.categoryId, categoryId),
              eq(catalogValues.optionId, optionId),
              eq(catalogValues.id, valueId),
            ),
          )
      : [];
    if (allowed) resolved[field] = valueId;
    else if (value !== undefined)
      throw new BadRequestException(
        'This audience value is unavailable for the selected category or field.',
      );
  }
  return resolved;
}

export async function assertCatalogLeaf(db: CatalogDb, id: string) {
  const [category] = await db
    .select()
    .from(catalogCategories)
    .where(eq(catalogCategories.id, id))
    .for('share');
  if (!category)
    throw new BadRequestException('Select an existing catalog category.');
  const [child] = await db
    .select({ id: catalogCategories.id })
    .from(catalogCategories)
    .where(eq(catalogCategories.parentId, id))
    .limit(1);
  if (child)
    throw new BadRequestException('Select a category with no subcategories.');
}

export async function findCatalogOption(
  db: CatalogDb,
  categoryId: string | null | undefined,
  optionId: string,
) {
  if (
    audienceFields.some((field) => productAudienceOptions[field] === optionId)
  )
    throw new BadRequestException(
      'Set this field in the product category section.',
    );
  if (!categoryId)
    throw new BadRequestException('Select a catalog category first.');
  const [option] = await db
    .select({ id: catalogOptions.id, name: catalogOptions.name })
    .from(catalogCategoryOptions)
    .innerJoin(
      catalogOptions,
      eq(catalogCategoryOptions.optionId, catalogOptions.id),
    )
    .where(
      and(
        eq(catalogCategoryOptions.categoryId, categoryId),
        eq(catalogOptions.id, optionId),
      ),
    );
  if (!option)
    throw new BadRequestException(
      'This option is unavailable for the selected category.',
    );
  return option;
}

export async function findCatalogValue(
  db: CatalogDb,
  optionId: string | null,
  valueId: string,
) {
  if (!optionId)
    throw new BadRequestException('Select a catalog option first.');
  const [value] = await db
    .select()
    .from(catalogValues)
    .where(
      and(eq(catalogValues.id, valueId), eq(catalogValues.optionId, optionId)),
    );
  if (!value)
    throw new BadRequestException(
      'This value is unavailable for the selected option.',
    );
  return value;
}

@Injectable()
export class SharedCatalogService {
  constructor(@Inject(DATABASE) private readonly db: CatalogDb) {}

  async read(): Promise<SharedCatalogDto> {
    const [categories, options, values, links] = await Promise.all([
      this.db
        .select()
        .from(catalogCategories)
        .orderBy(asc(catalogCategories.name), asc(catalogCategories.id)),
      this.db
        .select()
        .from(catalogOptions)
        .orderBy(asc(catalogOptions.name), asc(catalogOptions.id)),
      this.db
        .select()
        .from(catalogValues)
        .orderBy(asc(catalogValues.name), asc(catalogValues.id)),
      this.db.select().from(catalogCategoryOptions),
    ]);
    return {
      categories: categories.map((category) => ({
        ...category,
        optionIds: links
          .filter((link) => link.categoryId === category.id)
          .map((link) => link.optionId),
      })),
      options: options.map((option) => ({
        ...option,
        productField: audienceFields.find(
          (field) => productAudienceOptions[field] === option.id,
        ),
        values: values
          .filter((value) => value.optionId === option.id)
          .map(({ id, name }) => ({ id, name })),
      })),
    };
  }

  async createCategory({ name, parentId }: CreateCatalogCategoryDto) {
    const slug = createCatalogSlug(name);
    if (!slug)
      throw new BadRequestException(
        'Category name must contain a letter or number.',
      );
    const id = generateUUIDv7();
    await this.db.transaction(async (tx) => {
      if (parentId) {
        const [parent] = await tx
          .select()
          .from(catalogCategories)
          .where(eq(catalogCategories.id, parentId))
          .for('update');
        if (!parent) throw new NotFoundException('Parent category not found.');
        const [assigned] = await tx
          .select({ id: products.id })
          .from(products)
          .where(eq(products.catalogCategoryId, parentId))
          .limit(1);
        if (assigned)
          throw new ConflictException(
            'Move products to another category before adding subcategories here.',
          );
      }
      await tx
        .insert(catalogCategories)
        .values({ id, name, parentId, slug: `${slug}-${id}` });
    });
  }

  renameCategory(id: string, name: string) {
    return this.write(
      this.db
        .update(catalogCategories)
        .set({ name })
        .where(eq(catalogCategories.id, id))
        .returning(),
    );
  }

  async deleteCategory(id: string) {
    await this.db.transaction(async (tx) => {
      const [category] = await tx
        .select({ id: catalogCategories.id })
        .from(catalogCategories)
        .where(eq(catalogCategories.id, id))
        .for('update');
      if (!category) throw new NotFoundException('Catalog category not found.');

      const [child] = await tx
        .select({ id: catalogCategories.id })
        .from(catalogCategories)
        .where(eq(catalogCategories.parentId, id))
        .limit(1);
      if (child)
        throw new ConflictException(
          'Delete this category’s subcategories first.',
        );

      const [assigned] = await tx
        .select({ id: products.id })
        .from(products)
        .where(eq(products.catalogCategoryId, id))
        .limit(1);
      if (assigned)
        throw new ConflictException(
          'Move products to another category before deleting this category.',
        );

      await tx
        .delete(catalogCategoryOptions)
        .where(eq(catalogCategoryOptions.categoryId, id));
      await tx.delete(catalogCategories).where(eq(catalogCategories.id, id));
    });
  }

  createOption(name: string) {
    return this.write(
      this.db.insert(catalogOptions).values({ name }).returning(),
    );
  }

  renameOption(id: string, name: string) {
    return this.write(
      this.db
        .update(catalogOptions)
        .set({ name })
        .where(eq(catalogOptions.id, id))
        .returning(),
    );
  }

  createValue(optionId: string, name: string) {
    return this.write(
      this.db.insert(catalogValues).values({ optionId, name }).returning(),
    );
  }

  renameValue(id: string, name: string) {
    return this.write(
      this.db
        .update(catalogValues)
        .set({ name })
        .where(eq(catalogValues.id, id))
        .returning(),
    );
  }

  async allowOption(categoryId: string, optionId: string) {
    try {
      await this.db.transaction(async (tx) => {
        await assertCatalogLeaf(tx, categoryId);
        await tx
          .insert(catalogCategoryOptions)
          .values({ categoryId, optionId })
          .onConflictDoNothing();
      });
    } catch (error) {
      this.rethrowWriteError(error);
    }
  }

  private async write(query: PromiseLike<unknown[]>) {
    try {
      if (!(await query).length)
        throw new NotFoundException('Catalog entry not found.');
    } catch (error) {
      this.rethrowWriteError(error);
    }
  }

  private rethrowWriteError(error: unknown): never {
    if (
      error instanceof DrizzleQueryError &&
      error.cause instanceof DatabaseError
    ) {
      if (error.cause.code === '23505')
        throw new ConflictException('This catalog name is already in use.');
      if (error.cause.code === '23503')
        throw new NotFoundException('Catalog entry not found.');
    }
    throw error;
  }
}
