import { sql } from 'drizzle-orm';
import {
  date,
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { store } from './app.schema';
import { user } from './auth.schema';
import { products } from './products.schema';

export const productFavorites = pgTable(
  'product_favorites',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.productId] }),
    index('product_favorites_product_idx').on(table.productId),
  ],
);

export const storefrontViews = pgTable(
  'storefront_views',
  {
    storeId: uuid('store_id')
      .notNull()
      .references(() => store.id, { onDelete: 'cascade' }),
    productId: uuid('product_id'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    day: date('day').notNull(),
    firstViewedAt: timestamp('first_viewed_at', {
      withTimezone: true,
    }).notNull(),
    lastViewedAt: timestamp('last_viewed_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    foreignKey({
      name: 'storefront_views_store_product_fk',
      columns: [table.storeId, table.productId],
      foreignColumns: [products.storeId, products.id],
    }).onDelete('cascade'),
    uniqueIndex('storefront_views_store_day_uidx')
      .on(table.storeId, table.userId, table.day)
      .where(sql`${table.productId} is null`),
    uniqueIndex('storefront_views_product_day_uidx')
      .on(table.storeId, table.productId, table.userId, table.day)
      .where(sql`${table.productId} is not null`),
    index('storefront_views_store_last_view_idx').on(
      table.storeId,
      table.lastViewedAt,
    ),
    index('storefront_views_user_idx').on(table.userId),
  ],
);
