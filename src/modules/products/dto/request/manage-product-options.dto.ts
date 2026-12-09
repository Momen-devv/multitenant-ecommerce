import { ApiProperty } from '@nestjs/swagger';
import { ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { CatalogIdDto } from '../shared-catalog.dto';

export class CreateProductOptionDto extends CatalogIdDto {}
export class UpdateProductOptionDto extends CatalogIdDto {}
export class CreateProductOptionValueDto extends CatalogIdDto {}
export class UpdateProductOptionValueDto extends CatalogIdDto {}

export class ReorderProductOptionValuesDto {
  @ApiProperty({ type: () => [String], format: 'uuid' })
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  valueIds!: string[];
}
