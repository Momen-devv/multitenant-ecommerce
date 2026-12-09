import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { seconds, Throttle } from '@nestjs/throttler';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { ApiSuccessResponse } from '@/common/decorators';
import {
  MarketplaceProductsQueryDto,
  MarketplaceStoresQueryDto,
} from '../dto/request/marketplace-browse-query.dto';
import {
  MarketplaceCategoriesDto,
  MarketplaceStoresDto,
} from '../dto/response/marketplace-browse-response.dto';
import { PublicProductSearchResponseDto } from '../dto/response/product-search-response.dto';
import { MarketplaceRepository } from '../repos/marketplace.repository';
import { PublicProductsRepository } from '../repos/public-products.repository';

@ApiTags('Marketplace')
@AllowAnonymous()
@Throttle({ default: { limit: 60, ttl: seconds(60) } })
@Controller('marketplace')
export class MarketplaceController {
  constructor(
    private readonly marketplace: MarketplaceRepository,
    private readonly products: PublicProductsRepository,
  ) {}

  @Get('stores')
  @ApiOperation({ summary: 'Browse active Stores' })
  @ApiSuccessResponse({
    description: 'Active Stores',
    model: MarketplaceStoresDto,
  })
  async stores(
    @Query() { offset = 0, limit = 20, sort }: MarketplaceStoresQueryDto,
  ): Promise<MarketplaceStoresDto> {
    const stores = await this.marketplace.listStores(
      offset,
      limit + 1,
      sort === 'featured',
    );
    return {
      items: stores.slice(0, limit),
      nextOffset: nextOffset(offset, limit, stores.length),
    };
  }

  @Get('categories')
  @ApiOperation({ summary: 'List marketplace category shortcuts' })
  @ApiSuccessResponse({
    description: 'Published categories with products',
    model: MarketplaceCategoriesDto,
  })
  async categories(): Promise<MarketplaceCategoriesDto> {
    return { items: await this.marketplace.listCategories() };
  }

  @Get('products')
  @ApiOperation({
    summary:
      'Browse recent Products or filter by catalog category and variant values',
  })
  @ApiSuccessResponse({
    description: 'Published Products',
    model: PublicProductSearchResponseDto,
  })
  async browseProducts(
    @Query()
    { offset = 0, limit = 20, category, values }: MarketplaceProductsQueryDto,
  ): Promise<PublicProductSearchResponseDto> {
    const ids = await this.marketplace.listProductIds(
      offset,
      limit + 1,
      category,
      values ? [...new Set(values.split(','))] : [],
    );
    return {
      items: await this.products.findPublishedSearchCards(ids.slice(0, limit)),
      nextOffset: nextOffset(offset, limit, ids.length),
    };
  }
}

function nextOffset(offset: number, limit: number, size: number) {
  const next = offset + limit;
  return size > limit && next <= 10000 ? next : null;
}
