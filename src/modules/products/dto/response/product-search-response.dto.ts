import { ApiProperty } from '@nestjs/swagger';
import { PublicProductListItemResponseDto } from './product-response.dto';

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
