import { ApiProperty } from '@nestjs/swagger';

export class MarketplaceCategoryDto {
  @ApiProperty()
  slug!: string;

  @ApiProperty()
  name!: string;
}

class MarketplaceStoreDto {
  @ApiProperty()
  slug!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({ type: String, nullable: true })
  imageUrl!: string | null;

  @ApiProperty({ type: String, nullable: true })
  category!: string | null;
}

export class MarketplaceStoresDto {
  @ApiProperty({ type: [MarketplaceStoreDto] })
  items!: MarketplaceStoreDto[];

  @ApiProperty({ type: Number, nullable: true })
  nextOffset!: number | null;
}

export class MarketplaceCategoriesDto {
  @ApiProperty({ type: [MarketplaceCategoryDto] })
  items!: MarketplaceCategoryDto[];
}
