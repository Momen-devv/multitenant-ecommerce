import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
  IsTimeZone,
  IsOptional,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import {
  MAX_BAN_DURATION_SECONDS,
  MIN_BAN_DURATION_SECONDS,
} from '@/common/constants/ban-duration.constants';

const assistantModes = ['start', 'answer', 'confirm', 'cancel'] as const;

export class AssistantCommandDto {
  @ApiProperty({
    description: 'Natural-language command for the role-aware assistant',
    example: 'Invite a manager',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  command!: string;

  @ApiPropertyOptional({ enum: assistantModes })
  @ValidateIf((dto: AssistantCommandDto) => dto.mode !== undefined)
  @IsIn(assistantModes)
  mode?: (typeof assistantModes)[number];

  @ApiPropertyOptional({ format: 'uuid' })
  @ValidateIf(
    (dto: AssistantCommandDto) =>
      dto.mode === 'answer' ||
      dto.mode === 'confirm' ||
      dto.mode === 'cancel' ||
      dto.draftId !== undefined,
  )
  @IsUUID('4')
  draftId?: string;

  @ApiPropertyOptional({ example: 'Africa/Cairo' })
  @IsOptional()
  @IsTimeZone()
  timeZone?: string;

  @ApiPropertyOptional({
    description: 'Duration in seconds when answering a temporary ban draft',
    minimum: MIN_BAN_DURATION_SECONDS,
    maximum: MAX_BAN_DURATION_SECONDS,
    example: 604800,
  })
  @ValidateIf(
    (dto: AssistantCommandDto) => dto.banDurationSeconds !== undefined,
  )
  @IsInt()
  @Min(MIN_BAN_DURATION_SECONDS)
  @Max(MAX_BAN_DURATION_SECONDS)
  banDurationSeconds?: number;
}
