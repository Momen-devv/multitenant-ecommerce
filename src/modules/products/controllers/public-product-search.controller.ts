import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { Controller, Get, HttpStatus, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { seconds, Throttle } from '@nestjs/throttler';
import {
  ApiErrorResponse,
  ApiSuccessResponse,
  ResponseMessage,
} from '@/common/decorators';
import { ParseSlugPipe } from '@/common/pipes/parse-slug.pipe';
import {
  MarketplaceProductSearchQueryDto,
  StorefrontProductSearchQueryDto,
} from '../dto/request/public-product-search-query.dto';
import {
  MarketplaceProductSearchResponseDto,
  PublicProductSearchResponseDto,
} from '../dto/response/product-search-response.dto';
import { PublicProductSearchService } from '../services/public-product-search.service';

@ApiTags('Public Products')
@AllowAnonymous()
@Throttle({ default: { limit: 60, ttl: seconds(60) } })
@Controller()
export class PublicProductSearchController {
  constructor(private readonly search: PublicProductSearchService) {}

  @Get('stores/:storeSlug/search/products')
  @ApiOperation({ summary: 'Search published Products in an active Store' })
  @ApiParam({ name: 'storeSlug', example: 'acme-store' })
  @ApiSuccessResponse({
    description: 'Matching Products',
    model: PublicProductSearchResponseDto,
  })
  @ApiErrorResponse(
    HttpStatus.BAD_REQUEST,
    'Invalid Store slug or search query',
  )
  @ApiErrorResponse(HttpStatus.NOT_FOUND, 'Store not found')
  @ApiErrorResponse(
    HttpStatus.SERVICE_UNAVAILABLE,
    'Product search is temporarily unavailable',
  )
  @ResponseMessage('Product search completed')
  storefront(
    @Param('storeSlug', ParseSlugPipe) storeSlug: string,
    @Query() query: StorefrontProductSearchQueryDto,
  ) {
    return this.search.storefront(storeSlug, query);
  }

  @Get('marketplace/products/search')
  @ApiOperation({ summary: 'Search published Products across active Stores' })
  @ApiSuccessResponse({
    description: 'Matching Products',
    model: MarketplaceProductSearchResponseDto,
  })
  @ApiErrorResponse(HttpStatus.BAD_REQUEST, 'Invalid search query')
  @ApiErrorResponse(
    HttpStatus.SERVICE_UNAVAILABLE,
    'Product search is temporarily unavailable',
  )
  @ResponseMessage('Product search completed')
  marketplace(@Query() query: MarketplaceProductSearchQueryDto) {
    return this.search.marketplace(query);
  }
}
