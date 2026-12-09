import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Length, Matches } from 'class-validator';
import { trimStringValue } from '@/common/utils';
import type { ProductAudience } from '../domain/product-audience';

export const catalogIdPattern = /^[a-z0-9-]{1,80}$/;

export class CatalogLabelDto {
  @ApiProperty({ minLength: 1, maxLength: 100 })
  @Transform(trimStringValue)
  @IsString()
  @Length(1, 100)
  name!: string;
}

export class CatalogIdDto {
  @ApiProperty({ maxLength: 80 })
  @IsString()
  @Matches(catalogIdPattern)
  id!: string;
}

export class CreateCatalogCategoryDto extends CatalogLabelDto {
  @ApiPropertyOptional({ maxLength: 80 })
  @IsOptional()
  @IsString()
  @Matches(catalogIdPattern)
  parentId?: string;
}

export class CatalogValueDto extends CatalogIdDto {
  @ApiProperty()
  name!: string;
}

export class CatalogOptionDto extends CatalogValueDto {
  @ApiProperty({ type: () => [CatalogValueDto] })
  values!: CatalogValueDto[];
}

export class SharedCatalogOptionDto extends CatalogOptionDto {
  @ApiPropertyOptional({ enum: ['genderValueId', 'ageGroupValueId'] })
  productField?: keyof ProductAudience;
}

export class ProductAudienceDto implements ProductAudience {
  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 })
  @IsOptional()
  @IsString()
  @Matches(catalogIdPattern)
  genderValueId?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, maxLength: 80 })
  @IsOptional()
  @IsString()
  @Matches(catalogIdPattern)
  ageGroupValueId?: string | null;
}

export class StorefrontCatalogCategoryDto extends CatalogValueDto {
  @ApiProperty()
  slug!: string;

  @ApiProperty({ type: String, nullable: true })
  parentId!: string | null;
}

export class CatalogCategoryDto extends StorefrontCatalogCategoryDto {
  @ApiProperty({ type: [String] })
  optionIds!: string[];
}

export class SharedCatalogDto {
  @ApiProperty({ type: () => [CatalogCategoryDto] })
  categories!: CatalogCategoryDto[];

  @ApiProperty({ type: () => [SharedCatalogOptionDto] })
  options!: SharedCatalogOptionDto[];
}

export class StorefrontCatalogCategoriesDto {
  @ApiProperty({ type: () => [StorefrontCatalogCategoryDto] })
  items!: StorefrontCatalogCategoryDto[];
}
