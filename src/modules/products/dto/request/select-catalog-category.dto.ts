import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, Matches, Min } from 'class-validator';
import { catalogIdPattern, ProductAudienceDto } from '../shared-catalog.dto';

export class SelectCatalogCategoryDto extends ProductAudienceDto {
  @ApiProperty({ maxLength: 80 })
  @IsString()
  @Matches(catalogIdPattern)
  id!: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  expectedVersion!: number;
}
