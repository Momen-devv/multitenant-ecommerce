import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiHeader,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { seconds, Throttle } from '@nestjs/throttler';
import { OrgRoles } from '@thallesp/nestjs-better-auth';
import {
  ActiveStore,
  ApiErrorResponse,
  ApiSuccessResponse,
  ResponseMessage,
} from '@/common/decorators';
import { OrganizationRole } from '@/common/enums';
import type { ActiveStoreContext } from '@/common/guards/active-store.guard';
import { StoreMembershipGuard } from '@/common/guards/store-membership.guard';
import {
  CreateStoreCouponDto,
  StoreCouponDto,
  StoreCouponListDto,
  StoreCouponQueryDto,
} from '../dto/coupon.dto';
import { CouponsRepository } from '../repos/coupons.repository';

@ApiTags('Store Coupons')
@ApiCookieAuth('mte.session_token')
@ApiHeader({ name: 'x-expected-store-id', required: false })
@ApiErrorResponse(HttpStatus.FORBIDDEN, 'Store owner membership required')
@Controller('stores/me/coupons')
@UseGuards(StoreMembershipGuard)
@OrgRoles([OrganizationRole.OWNER])
export class StoreCouponsController {
  constructor(private readonly coupons: CouponsRepository) {}

  @Get()
  @ApiOperation({ operationId: 'listStoreCoupons' })
  @ApiSuccessResponse({
    description: 'Store coupons retrieved',
    model: StoreCouponListDto,
  })
  @ResponseMessage('Store coupons retrieved')
  list(
    @ActiveStore() store: ActiveStoreContext,
    @Query() query: StoreCouponQueryDto,
  ) {
    return this.coupons.list(store.storeId, query.after);
  }

  @Post()
  @Throttle({ default: { limit: 20, ttl: seconds(60) } })
  @ApiOperation({ operationId: 'createStoreCoupon' })
  @ApiSuccessResponse({
    status: HttpStatus.CREATED,
    description: 'Coupon created',
    model: StoreCouponDto,
  })
  @ApiErrorResponse(
    HttpStatus.CONFLICT,
    'Coupon code already exists in the Store or the active Store changed',
  )
  @ResponseMessage('Coupon created')
  create(
    @ActiveStore() store: ActiveStoreContext,
    @Body() dto: CreateStoreCouponDto,
  ) {
    return this.coupons.create(store.storeId, dto);
  }

  @Patch(':couponId/deactivate')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 20, ttl: seconds(60) } })
  @ApiOperation({ operationId: 'deactivateStoreCoupon' })
  @ApiNoContentResponse({ description: 'Coupon deactivated' })
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Coupon not found in the Store')
  deactivate(
    @ActiveStore() store: ActiveStoreContext,
    @Param('couponId', ParseUUIDPipe) couponId: string,
  ) {
    return this.coupons.deactivate(store.storeId, couponId);
  }
}
