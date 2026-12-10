import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Session,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiNoContentResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle, seconds } from '@nestjs/throttler';
import { ApiErrorResponse, ApiSuccessResponse } from '@/common/decorators';
import { ParseSlugPipe } from '@/common/pipes/parse-slug.pipe';
import type { CurrentUser } from '@/modules/auth/types/auth.types';
import {
  FavoriteDto,
  FavoritesDto,
  RecordStorefrontViewDto,
} from './engagement.dto';
import { EngagementService } from './engagement.service';

@ApiTags('Favorites')
@ApiCookieAuth('mte.session_token')
@Controller('users/me/favorites')
export class FavoritesController {
  constructor(private readonly engagement: EngagementService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOperation({
    operationId: 'listMyFavorites',
    summary: 'List saved products across all stores',
  })
  @ApiSuccessResponse({
    description: 'Favorites retrieved',
    model: FavoritesDto,
  })
  list(@Session() session: CurrentUser) {
    return this.engagement.list(session.user.id);
  }

  @Put(':productId')
  @ApiParam({ name: 'productId', format: 'uuid' })
  @ApiOperation({
    operationId: 'addFavorite',
    summary: 'Save a product to Favorites',
  })
  @ApiSuccessResponse({ description: 'Product saved', model: FavoriteDto })
  @ApiErrorResponse(HttpStatus.CONFLICT, 'FAVORITES_LIMIT_REACHED')
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Published Product not found')
  add(
    @Session() session: CurrentUser,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.engagement.add(session.user.id, productId.toLowerCase());
  }

  @Delete(':productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiParam({ name: 'productId', format: 'uuid' })
  @ApiOperation({
    operationId: 'removeFavorite',
    summary: 'Remove a saved product',
  })
  @ApiNoContentResponse()
  remove(
    @Session() session: CurrentUser,
    @Param('productId', ParseUUIDPipe) productId: string,
  ) {
    return this.engagement.remove(session.user.id, productId);
  }
}

@ApiTags('Storefront Activity')
@ApiCookieAuth('mte.session_token')
@Controller('stores/:storeSlug/views')
export class StorefrontViewsController {
  constructor(private readonly engagement: EngagementService) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 30, ttl: seconds(60) } })
  @ApiParam({ name: 'storeSlug', type: String })
  @ApiOperation({
    operationId: 'recordStorefrontView',
    summary: 'Record a signed-in storefront visit',
  })
  @ApiNoContentResponse()
  record(
    @Session() session: CurrentUser,
    @Param('storeSlug', ParseSlugPipe) storeSlug: string,
    @Body() dto: RecordStorefrontViewDto,
  ) {
    return this.engagement.recordView(
      session.user.id,
      storeSlug,
      dto.productId,
    );
  }
}
