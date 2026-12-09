import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsOptional,
  IsUUID,
  Matches,
} from 'class-validator';
import { StoreStatus } from '@/common/enums';
import {
  PLATFORM_USER_AUDIT_ACTIONS,
  platformAuditOutcome,
} from '@/infrastructure/database/schema/platform-audit.schema';

const AUDIT_ACTIONS = [
  ...PLATFORM_USER_AUDIT_ACTIONS,
  'store.closed',
  'store.suspended',
  'store.reactivated',
] as const;
const datePattern = /^[1-9]\d{3}-\d{2}-\d{2}$/;

export class PlatformAuditQueryDto {
  @ApiPropertyOptional({ enum: AUDIT_ACTIONS })
  @IsOptional()
  @IsIn(AUDIT_ACTIONS)
  action?: (typeof AUDIT_ACTIONS)[number];

  @ApiPropertyOptional({ type: String, format: 'date' })
  @IsOptional()
  @Matches(datePattern)
  @IsDateString({ strict: true })
  from?: string;

  @ApiPropertyOptional({ type: String, format: 'date' })
  @IsOptional()
  @Matches(datePattern)
  @IsDateString({ strict: true })
  to?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  storeId?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  before?: string;
}

export class PlatformAuditEventDto {
  @ApiProperty() id: string;
  @ApiProperty({ enum: AUDIT_ACTIONS }) action: (typeof AUDIT_ACTIONS)[number];
  @ApiProperty({ enum: ['store', 'user'] }) targetType: 'store' | 'user';
  @ApiProperty({ type: String, nullable: true }) targetId: string | null;
  @ApiProperty({ type: String, nullable: true }) targetName: string | null;
  @ApiProperty({ type: String, nullable: true }) actorId: string | null;
  @ApiProperty({ type: String, nullable: true }) actorName: string | null;
  @ApiProperty({ enum: ['platform_super_admin', 'store_owner'] })
  actorAuthority: 'platform_super_admin' | 'store_owner';
  @ApiProperty() reason: string;
  @ApiProperty({ enum: platformAuditOutcome.enumValues })
  outcome: (typeof platformAuditOutcome.enumValues)[number];
  @ApiProperty({ enum: StoreStatus, nullable: true })
  previousStatus: StoreStatus | null;
  @ApiProperty({ enum: StoreStatus, nullable: true })
  newStatus: StoreStatus | null;
  @ApiProperty({ type: String, nullable: true }) previousRole: string | null;
  @ApiProperty({ type: String, nullable: true }) newRole: string | null;
  @ApiProperty({ type: String, format: 'date-time' }) createdAt: string;
}

export class PlatformAuditPageDto {
  @ApiProperty({ type: [PlatformAuditEventDto] })
  items: PlatformAuditEventDto[];
  @ApiProperty({ type: String, nullable: true }) nextCursor: string | null;
}
