import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  ValidateIf,
} from 'class-validator';

export class UpdateStoreDto {
  @ApiProperty({
    description: 'The name of the store (optional)',
    example: 'My Store',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(50)
  name?: string;

  @ApiProperty({
    description: 'A brief description of the store (optional)',
    example: 'This is my awesome store',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Use Jev to check product comments before publishing',
  })
  @Transform(
    ({ obj, key }: { obj: Record<string, unknown>; key: string }) => obj[key],
    { toClassOnly: true },
  )
  @ValidateIf((_: UpdateStoreDto, value: unknown) => value !== undefined)
  @IsBoolean()
  aiCommentModerationEnabled?: boolean;
}
