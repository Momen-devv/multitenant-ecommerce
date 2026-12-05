import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Session } from '@thallesp/nestjs-better-auth';
import type { Response } from 'express';
import { ApiSuccessResponse, ResponseMessage } from '@/common/decorators';
import type { CurrentUser } from '@/modules/auth/types/auth.types';
import { MyStoresResponseDto, SetActiveStoreOrganizationDto } from '../dto';
import { StoreMembershipService } from '../services/store-membership.service';

@ApiTags('Store Membership')
@ApiCookieAuth('mte.session_token')
@Controller('stores/organization')
export class StoreOrganizationController {
  constructor(private readonly membershipService: StoreMembershipService) {}

  @Get('mine')
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'List stores the signed-in user belongs to' })
  @ApiSuccessResponse({
    description: 'Store memberships retrieved successfully',
    model: MyStoresResponseDto,
  })
  @ResponseMessage('Store memberships retrieved successfully')
  async listMyStores(@Session() session: CurrentUser) {
    const items = await this.membershipService.listMyStores(session.user.id);
    return { items };
  }

  @Post('set-active')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Set or clear the current session active store organization',
  })
  @ApiSuccessResponse({
    description: 'Active organization updated successfully',
  })
  @ResponseMessage('Active organization updated successfully')
  async setActiveOrganization(
    @Body() dto: SetActiveStoreOrganizationDto,
    @Headers() headers: Record<string, string>,
    @Session() session: CurrentUser,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.membershipService.setActiveOrganization(
      dto,
      headers,
      session,
    );
    const cookies = result.headers.getSetCookie();
    if (cookies.length) response.append('Set-Cookie', cookies);
    response.setHeader('Cache-Control', 'no-store');
    return result.response;
  }
}
