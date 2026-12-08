import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, gt, inArray, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import { CodedHttpError } from '@/common/errors';
import * as schema from '@/infrastructure/database/schema/schema';
import {
  checkoutAttempts,
  storeCoupons,
} from '@/infrastructure/database/schema/schema';
import { couponDiscountAmount } from '../domain/coupon-discount';
import type { CreateStoreCouponDto } from '../dto/coupon.dto';

type Database = NodePgDatabase<typeof schema>;
const PAGE_SIZE = 50;
const RESERVING_STATUSES = ['creating', 'pending', 'cancelling'] as const;

const couponFields = {
  id: storeCoupons.id,
  code: storeCoupons.code,
  discountType: storeCoupons.discountType,
  discountValue: storeCoupons.discountValue,
  minimumSubtotal: storeCoupons.minimumSubtotal,
  usageLimit: storeCoupons.usageLimit,
  expiresAt: storeCoupons.expiresAt,
  deactivatedAt: storeCoupons.deactivatedAt,
};

@Injectable()
export class CouponsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async list(storeId: string, after?: string) {
    const rows = await this.db
      .select({
        ...couponFields,
        usedCount: this.db.$count(
          checkoutAttempts,
          and(
            eq(checkoutAttempts.couponId, storeCoupons.id),
            eq(checkoutAttempts.status, 'succeeded'),
          ),
        ),
        reservedCount: this.db.$count(
          checkoutAttempts,
          and(
            eq(checkoutAttempts.couponId, storeCoupons.id),
            inArray(checkoutAttempts.status, RESERVING_STATUSES),
          ),
        ),
      })
      .from(storeCoupons)
      .where(
        and(
          eq(storeCoupons.storeId, storeId),
          after ? gt(storeCoupons.code, after.toUpperCase()) : undefined,
        ),
      )
      .orderBy(asc(storeCoupons.code))
      .limit(PAGE_SIZE + 1);

    const items = rows.slice(0, PAGE_SIZE);
    return {
      items,
      nextAfter: rows.length > PAGE_SIZE ? items.at(-1)!.code : null,
    };
  }

  async create(storeId: string, dto: CreateStoreCouponDto) {
    const expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : null;
    if (expiresAt && !(expiresAt.getTime() > Date.now())) {
      throw new CodedHttpError(
        HttpStatus.BAD_REQUEST,
        'INVALID_COUPON_EXPIRY',
        'Coupon expiry must be in the future.',
      );
    }
    if (dto.discountType === 'percentage' && dto.discountValue > 100) {
      throw new CodedHttpError(
        HttpStatus.BAD_REQUEST,
        'INVALID_COUPON_DISCOUNT',
        'Percentage discounts must be between 1 and 100.',
      );
    }

    const [coupon] = await this.db
      .insert(storeCoupons)
      .values({
        storeId,
        code: dto.code.toUpperCase(),
        discountType: dto.discountType,
        discountValue: dto.discountValue,
        minimumSubtotal: dto.minimumSubtotal ?? 0,
        usageLimit: dto.usageLimit ?? null,
        expiresAt,
      })
      .onConflictDoNothing({
        target: [storeCoupons.storeId, storeCoupons.code],
      })
      .returning(couponFields);
    if (!coupon) {
      throw new CodedHttpError(
        HttpStatus.CONFLICT,
        'COUPON_CODE_EXISTS',
        'This code already exists for this Store.',
      );
    }
    return { ...coupon, usedCount: 0, reservedCount: 0 };
  }

  async deactivate(storeId: string, couponId: string) {
    const [coupon] = await this.db
      .update(storeCoupons)
      .set({
        deactivatedAt: sql`coalesce(${storeCoupons.deactivatedAt}, now())`,
      })
      .where(
        and(eq(storeCoupons.storeId, storeId), eq(storeCoupons.id, couponId)),
      )
      .returning({ id: storeCoupons.id });
    if (!coupon) {
      throw new CodedHttpError(
        HttpStatus.NOT_FOUND,
        'RESOURCE_NOT_FOUND',
        'Coupon not found.',
      );
    }
  }

  async apply(
    tx: Database,
    storeId: string,
    code: string,
    subtotal: number,
    confirming: boolean,
  ) {
    const query = tx
      .select()
      .from(storeCoupons)
      .where(
        and(
          eq(storeCoupons.storeId, storeId),
          eq(storeCoupons.code, code.toUpperCase()),
        ),
      );
    // Only checkout confirmation holds the coupon row lock. While it holds
    // the lock, it checks capacity and inserts the attempt in one transaction.
    const [coupon] = await (confirming ? query.for('update') : query);
    if (
      !coupon ||
      coupon.deactivatedAt ||
      (coupon.expiresAt && coupon.expiresAt <= new Date())
    ) {
      throw this.unavailable('This coupon is unavailable for this Store.');
    }
    if (subtotal < coupon.minimumSubtotal) {
      throw this.unavailable(
        'The merchandise subtotal is below this coupon’s minimum.',
      );
    }

    const amount = couponDiscountAmount(
      subtotal,
      coupon.discountType,
      coupon.discountValue,
    );
    if (amount === 0) {
      throw this.unavailable(
        'This coupon does not discount the current subtotal.',
      );
    }
    if (coupon.usageLimit !== null) {
      const count = await tx.$count(
        checkoutAttempts,
        and(
          eq(checkoutAttempts.couponId, coupon.id),
          inArray(checkoutAttempts.status, [
            ...RESERVING_STATUSES,
            'succeeded',
          ]),
        ),
      );
      if (count >= coupon.usageLimit) {
        throw this.unavailable('This coupon has reached its usage limit.');
      }
    }
    return { id: coupon.id, code: coupon.code, amount };
  }

  private unavailable(message: string) {
    return new CodedHttpError(
      HttpStatus.UNPROCESSABLE_ENTITY,
      'COUPON_UNAVAILABLE',
      message,
    );
  }
}
