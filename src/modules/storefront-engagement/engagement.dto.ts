import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, ValidateIf } from 'class-validator';

export class FavoriteProductDto {
  @ApiProperty() name: string;
  @ApiProperty() slug: string;
  @ApiProperty() storeName: string;
  @ApiProperty() storeSlug: string;
  @ApiProperty({ type: String, nullable: true }) imageUrl: string | null;
}

export class FavoriteDto {
  @ApiProperty({ format: 'uuid' }) productId: string;
  @ApiProperty({ type: FavoriteProductDto, nullable: true })
  product: FavoriteProductDto | null;
}

export class FavoritesDto {
  @ApiProperty({ type: [FavoriteDto] }) items: FavoriteDto[];
  @ApiProperty({ example: 20 }) limit: number;
}

export class RecordStorefrontViewDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf((_, value) => value !== undefined)
  @IsUUID()
  productId?: string;
}
