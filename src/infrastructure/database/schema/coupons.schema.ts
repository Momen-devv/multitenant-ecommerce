import { generateUUIDv7 } from '@/common/utils';
import { sql } from 'drizzle-orm';
import {
  check,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { store } from './app.schema';

export const couponDiscountType = pgEnum('coupon_discount_type', [
  'percentage',
  'fixed',
]);

export const storeCoupons = pgTable(
  'store_coupons',
  {
    id: uuid('id').primaryKey().$defaultFn(generateUUIDv7),
    storeId: uuid('store_id')
      .notNull()
      .references(() => store.id, { onDelete: 'cascade' }),
    code: varchar('code', { length: 32 }).notNull(),
    discountType: couponDiscountType('discount_type').notNull(),
    discountValue: integer('discount_value').notNull(),
    minimumSubtotal: integer('minimum_subtotal').notNull().default(0),
    usageLimit: integer('usage_limit'),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    deactivatedAt: timestamp('deactivated_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    unique('store_coupons_store_code_uidx').on(t.storeId, t.code),
    unique('store_coupons_store_id_uidx').on(t.storeId, t.id),
    check(
      'store_coupons_code_check',
      sql`${t.code} ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'`,
    ),
    check(
      'store_coupons_discount_check',
      sql`(${t.discountType} = 'percentage' AND ${t.discountValue} BETWEEN 1 AND 100)
          OR (${t.discountType} = 'fixed' AND ${t.discountValue} BETWEEN 1 AND 99999999)`,
    ),
    check(
      'store_coupons_limits_check',
      sql`${t.minimumSubtotal} BETWEEN 0 AND 99999999 AND ${t.usageLimit} BETWEEN 1 AND 1000000`,
    ),
  ],
);
