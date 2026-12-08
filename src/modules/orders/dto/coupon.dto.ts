import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';

export const COUPON_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{2,31}$/;
export const COUPON_CODE_MESSAGE =
  'Use a coupon code with 3–32 letters, numbers, hyphens, or underscores, starting with a letter or number.';
const DISCOUNT_TYPES = ['percentage', 'fixed'] as const;

export class CreateStoreCouponDto {
  @ApiProperty({ minLength: 3, maxLength: 32, example: 'WELCOME10' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @Matches(COUPON_CODE_PATTERN, { message: COUPON_CODE_MESSAGE })
  code!: string;

  @ApiProperty({ enum: DISCOUNT_TYPES })
  @IsIn(DISCOUNT_TYPES)
  discountType!: (typeof DISCOUNT_TYPES)[number];

  @ApiProperty({
    minimum: 1,
    maximum: 99_999_999,
    description: 'Whole percentage points or cents for a fixed discount.',
  })
  @IsInt()
  @Min(1)
  @Max(99_999_999)
  discountValue!: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 99_999_999 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(99_999_999)
  minimumSubtotal?: number;

  @ApiPropertyOptional({ minimum: 1, maximum: 1_000_000 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  usageLimit?: number;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsISO8601({ strict: true, strictSeparator: true })
  @Matches(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/,
  )
  expiresAt?: string;
}

export class StoreCouponQueryDto {
  @ApiPropertyOptional({ description: 'Start after this coupon code.' })
  @IsOptional()
  @Matches(COUPON_CODE_PATTERN)
  after?: string;
}

export class StoreCouponDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty() code!: string;
  @ApiProperty({ enum: DISCOUNT_TYPES })
  discountType!: (typeof DISCOUNT_TYPES)[number];
  @ApiProperty() discountValue!: number;
  @ApiProperty() minimumSubtotal!: number;
  @ApiProperty({ type: Number, nullable: true }) usageLimit!: number | null;
  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  expiresAt!: Date | null;
  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  deactivatedAt!: Date | null;
  @ApiProperty() usedCount!: number;
  @ApiProperty() reservedCount!: number;
}

export class StoreCouponListDto {
  @ApiProperty({ type: () => [StoreCouponDto] }) items!: StoreCouponDto[];
  @ApiProperty({ type: String, nullable: true }) nextAfter!: string | null;
}
