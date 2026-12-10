import { ApiProperty } from '@nestjs/swagger';
import { PublicProductListItemResponseDto } from './product-response.dto';
import { CatalogOptionDto, CatalogValueDto } from '../shared-catalog.dto';

export class PublicProductSearchItemDto extends PublicProductListItemResponseDto {
  @ApiProperty()
  storeSlug!: string;

  @ApiProperty()
  storeName!: string;
}

export class PublicProductSearchResponseDto {
  @ApiProperty({ type: [PublicProductSearchItemDto] })
  items!: PublicProductSearchItemDto[];

  @ApiProperty({ type: Number, nullable: true })
  nextOffset!: number | null;
}

export class SearchCategoryDto extends CatalogValueDto {
  @ApiProperty({ description: 'Number of distinct matching products' })
  count!: number;

  @ApiProperty()
  slug!: string;

  @ApiProperty({ type: String, nullable: true })
  parentId!: string | null;
}

export class MarketplaceSearchFiltersDto {
  @ApiProperty({ type: [SearchCategoryDto] })
  categories!: SearchCategoryDto[];

  @ApiProperty({ type: [CatalogOptionDto] })
  options!: CatalogOptionDto[];

  @ApiProperty({
    type: Number,
    nullable: true,
    description: 'Highest USD variant price in cents before filters',
  })
  highestPrice!: number | null;
}

export class MarketplaceProductSearchResponseDto extends PublicProductSearchResponseDto {
  @ApiProperty()
  total!: number;

  @ApiProperty({ type: MarketplaceSearchFiltersDto })
  filters!: MarketplaceSearchFiltersDto;
}
