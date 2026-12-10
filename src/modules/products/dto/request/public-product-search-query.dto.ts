import { PRODUCT_SEARCH_WINDOW } from '@/infrastructure/search/product-search.index';
import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  Min,
} from 'class-validator';

export const marketplaceSearchSorts = [
  'relevance',
  'price-asc',
  'price-desc',
] as const;

const parseInteger = ({
  obj,
  key,
}: {
  obj: Record<string, unknown>;
  key: string;
}) => {
  const value = obj[key];
  return typeof value === 'string' && /^\d+$/.test(value)
    ? Number(value)
    : value;
};

export class PublicProductSearchQueryDto {
  @ApiProperty({ minLength: 1, maxLength: 200, example: 'linen shirt' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Length(1, 200)
  q!: string;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 50 })
  @Transform(parseInteger)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;

  @ApiPropertyOptional({
    default: 0,
    minimum: 0,
    maximum: PRODUCT_SEARCH_WINDOW - 1,
  })
  @Transform(parseInteger)
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PRODUCT_SEARCH_WINDOW - 1)
  offset?: number;
}

export class StorefrontProductSearchQueryDto extends PublicProductSearchQueryDto {
  @ApiPropertyOptional({
    description: 'Shared category slug, including descendant categories',
    maxLength: 200,
  })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  catalogCategory?: string;
}

export class MarketplaceProductSearchQueryDto extends OmitType(
  PublicProductSearchQueryDto,
  ['q', 'offset'] as const,
) {
  @ApiPropertyOptional({
    description: 'Omit or leave empty to browse all products',
    maxLength: 200,
    example: 'linen shirt',
  })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsOptional()
  @IsString()
  @Length(0, 200)
  q?: string;

  @ApiPropertyOptional({
    default: 0,
    minimum: 0,
    maximum: Number.MAX_SAFE_INTEGER,
  })
  @Transform(parseInteger)
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  offset?: number;

  @ApiPropertyOptional({ maxLength: 200 })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  category?: string;

  @ApiPropertyOptional({
    description:
      'Comma-separated shared catalog value IDs. Values within an option are alternatives.',
    maxLength: 1943,
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]{1,80}(,[a-z0-9-]{1,80}){0,23}$/)
  values?: string;

  @ApiPropertyOptional({
    minimum: 0,
    maximum: 2147483647,
    description: 'Minimum price in cents',
  })
  @Transform(parseInteger)
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  minPrice?: number;

  @ApiPropertyOptional({
    minimum: 0,
    maximum: 2147483647,
    description: 'Maximum price in cents',
  })
  @Transform(parseInteger)
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  maxPrice?: number;

  @ApiPropertyOptional({ enum: ['true'] })
  @IsOptional()
  @IsIn(['true'])
  inStock?: 'true';

  @ApiPropertyOptional({ enum: marketplaceSearchSorts, default: 'relevance' })
  @IsOptional()
  @IsIn(marketplaceSearchSorts)
  sort?: (typeof marketplaceSearchSorts)[number];
}
