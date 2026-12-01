import { PRODUCT_SEARCH_WINDOW } from '@/infrastructure/search/product-search.index';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';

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
