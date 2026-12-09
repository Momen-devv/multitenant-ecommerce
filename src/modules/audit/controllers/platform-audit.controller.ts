import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '@thallesp/nestjs-better-auth';
import { ApiSuccessResponse } from '@/common/decorators';
import { AuthRole } from '@/common/enums';
import {
  PlatformAuditPageDto,
  PlatformAuditQueryDto,
} from '../dto/platform-audit.dto';
import { PlatformAuditService } from '../services/platform-audit.service';

@ApiTags('Platform Audit')
@ApiCookieAuth('mte.session_token')
@Roles([AuthRole.PLATFORM_SUPER_ADMIN])
@Controller('platform/audit')
export class PlatformAuditController {
  constructor(private readonly audit: PlatformAuditService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOperation({ summary: 'List platform audit events' })
  @ApiSuccessResponse({
    description: 'Platform audit events',
    model: PlatformAuditPageDto,
  })
  list(@Query() query: PlatformAuditQueryDto) {
    return this.audit.list(query);
  }
}
