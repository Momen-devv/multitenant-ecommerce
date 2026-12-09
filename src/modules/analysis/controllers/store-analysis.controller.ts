import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Headers,
  NotFoundException,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiHeader, ApiParam, ApiTags } from '@nestjs/swagger';
import { Throttle, seconds } from '@nestjs/throttler';
import { ActiveStore, ApiSuccessResponse } from '@/common/decorators';
import { OrganizationRole } from '@/common/enums';
import type { ActiveStoreContext } from '@/common/guards/active-store.guard';
import { StoreMembershipGuard } from '@/common/guards/store-membership.guard';
import {
  AnalysisQueryDto,
  AnalysisReportDto,
  OWNER_REPORTS,
} from '../dto/analysis.dto';
import type { OwnerReport } from '../dto/analysis.dto';
import { AnalysisService } from '../services/analysis.service';

const privateResponse = 'private, no-store';

@ApiTags('Store Analysis')
@ApiCookieAuth('mte.session_token')
@UseGuards(StoreMembershipGuard)
@Throttle({ default: { limit: 30, ttl: seconds(60) } })
@Controller('stores/me/analysis')
export class StoreAnalysisController {
  constructor(private readonly analysis: AnalysisService) {}

  @Get(':report')
  @Header('Cache-Control', privateResponse)
  @ApiHeader({ name: 'x-expected-store-id', required: true })
  @ApiParam({ name: 'report', enum: OWNER_REPORTS })
  @ApiSuccessResponse({
    description: 'Store Analysis report',
    model: AnalysisReportDto,
  })
  report(
    @Param('report') report: OwnerReport,
    @Query() options: AnalysisQueryDto,
    @Headers('x-expected-store-id') expected: string | undefined,
    @ActiveStore() store: ActiveStoreContext,
  ) {
    if (!expected)
      throw new BadRequestException(
        'The x-expected-store-id header is required.',
      );
    if (
      !store.membershipRole
        ?.split(',')
        .map((role) => role.trim())
        .includes(OrganizationRole.OWNER)
    ) {
      throw new ForbiddenException('Store owner membership is required.');
    }
    if (!OWNER_REPORTS.includes(report)) throw new NotFoundException();
    return this.analysis.owner(report, options, store);
  }
}
