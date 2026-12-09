import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class MarketplaceBrowseQueryDto {
  @ApiPropertyOptional({ default: 0, minimum: 0, maximum: 10000 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  offset?: number;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 40 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(40)
  limit?: number;
}

export class MarketplaceStoresQueryDto extends MarketplaceBrowseQueryDto {
  @ApiPropertyOptional({ enum: ['featured'] })
  @IsOptional()
  @IsIn(['featured'])
  sort?: 'featured';
}

export class MarketplaceProductsQueryDto extends MarketplaceBrowseQueryDto {
  @ApiPropertyOptional({ maxLength: 200 })
  @IsOptional()
  @MaxLength(200)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  category?: string;
}
