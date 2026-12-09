import {
  index,
  pgTable,
  primaryKey,
  uniqueIndex,
  varchar,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { generateUUIDv7 } from '@/common/utils';

export const catalogCategories = pgTable(
  'catalog_categories',
  {
    id: varchar('id', { length: 80 }).primaryKey().$defaultFn(generateUUIDv7),
    name: varchar('name', { length: 200 }).notNull(),
    slug: varchar('slug', { length: 200 }).notNull().unique(),
    parentId: varchar('parent_id', { length: 80 }).references(
      (): AnyPgColumn => catalogCategories.id,
    ),
  },
  (table) => [index('catalog_categories_parent_idx').on(table.parentId)],
);

export const catalogOptions = pgTable(
  'catalog_options',
  {
    id: varchar('id', { length: 80 }).primaryKey().$defaultFn(generateUUIDv7),
    name: varchar('name', { length: 100 }).notNull(),
  },
  (table) => [
    uniqueIndex('catalog_options_name_uidx').on(sql`lower(${table.name})`),
  ],
);

export const catalogValues = pgTable(
  'catalog_values',
  {
    id: varchar('id', { length: 80 }).primaryKey().$defaultFn(generateUUIDv7),
    optionId: varchar('option_id', { length: 80 })
      .notNull()
      .references(() => catalogOptions.id),
    name: varchar('name', { length: 100 }).notNull(),
  },
  (table) => [
    uniqueIndex('catalog_values_option_name_uidx').on(
      table.optionId,
      sql`lower(${table.name})`,
    ),
  ],
);

export const catalogCategoryOptions = pgTable(
  'catalog_category_options',
  {
    categoryId: varchar('category_id', { length: 80 })
      .notNull()
      .references(() => catalogCategories.id),
    optionId: varchar('option_id', { length: 80 })
      .notNull()
      .references(() => catalogOptions.id),
  },
  (table) => [primaryKey({ columns: [table.categoryId, table.optionId] })],
);
