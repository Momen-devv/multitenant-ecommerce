import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiCookieAuth, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Throttle, seconds } from '@nestjs/throttler';
import { Roles } from '@thallesp/nestjs-better-auth';
import { ApiSuccessResponse } from '@/common/decorators';
import { AuthRole } from '@/common/enums';
import {
  AnalysisQueryDto,
  AnalysisReportDto,
  AnalysisSubscriptionDetailDto,
  PLATFORM_REPORTS,
} from '../dto/analysis.dto';
import type { PlatformReport } from '../dto/analysis.dto';
import { AnalysisService } from '../services/analysis.service';

const privateResponse = 'private, no-store';

@ApiTags('Platform Analysis')
@ApiCookieAuth('mte.session_token')
@Roles([AuthRole.PLATFORM_SUPER_ADMIN])
@Throttle({ default: { limit: 30, ttl: seconds(60) } })
@Controller('platform/analysis')
export class PlatformAnalysisController {
  constructor(private readonly analysis: AnalysisService) {}

  @Get('store-subscription/:storeId')
  @Header('Cache-Control', privateResponse)
  @ApiQuery({ name: 'subscriptionId', required: false, type: String })
  @ApiSuccessResponse({
    description: 'Store subscription details',
    model: AnalysisSubscriptionDetailDto,
  })
  subscription(
    @Param('storeId', ParseUUIDPipe) storeId: string,
    @Query('subscriptionId', new ParseUUIDPipe({ optional: true }))
    subscriptionId?: string,
  ) {
    return this.analysis.subscription(storeId, subscriptionId);
  }

  @Get(':report')
  @Header('Cache-Control', privateResponse)
  @ApiParam({ name: 'report', enum: PLATFORM_REPORTS })
  @ApiSuccessResponse({
    description: 'Platform Analysis report',
    model: AnalysisReportDto,
  })
  report(
    @Param('report') report: PlatformReport,
    @Query() options: AnalysisQueryDto,
  ) {
    if (!PLATFORM_REPORTS.includes(report)) throw new NotFoundException();
    return this.analysis.platform(report, options);
  }
}
