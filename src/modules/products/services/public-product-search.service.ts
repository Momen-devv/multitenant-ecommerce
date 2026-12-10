import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { isUUID } from 'class-validator';
import {
  ProductSearchIndex,
  PRODUCT_SEARCH_WINDOW,
} from '@/infrastructure/search/product-search.index';
import { StorefrontCacheContextReader } from '@/modules/stores/repos/storefront-cache-context.reader';
import {
  MarketplaceProductSearchQueryDto,
  PublicProductSearchQueryDto,
  StorefrontProductSearchQueryDto,
} from '../dto/request/public-product-search-query.dto';
import {
  MarketplaceProductSearchResponseDto,
  PublicProductSearchResponseDto,
} from '../dto/response/product-search-response.dto';
import { MarketplaceSearchRepository } from '../repos/marketplace-search.repository';
import { PublicProductsRepository } from '../repos/public-products.repository';

@Injectable()
export class PublicProductSearchService {
  constructor(
    private readonly index: ProductSearchIndex,
    private readonly stores: StorefrontCacheContextReader,
    private readonly products: PublicProductsRepository,
    private readonly marketplaceProducts: MarketplaceSearchRepository,
  ) {}

  async storefront(slug: string, query: StorefrontProductSearchQueryDto) {
    const store = await this.stores.findActive(slug);
    if (!store) throw new NotFoundException('Store not found');
    const scope = { id: store.id, slug };
    const { q, offset = 0, limit = 20, catalogCategory } = query;
    if (!catalogCategory) return this.search(query, scope);

    const ids = (
      await this.findIds(q, 0, PRODUCT_SEARCH_WINDOW, scope.id)
    ).filter((id) => isUUID(id));
    const matches = await this.products.findCatalogSearchIds(
      ids,
      scope.id,
      catalogCategory,
    );
    return {
      items: await this.products.findPublishedSearchCards(
        matches.slice(offset, offset + limit),
        { ...scope, catalogCategory },
      ),
      nextOffset: offset + limit < matches.length ? offset + limit : null,
    };
  }

  async marketplace(
    query: MarketplaceProductSearchQueryDto,
  ): Promise<MarketplaceProductSearchResponseDto> {
    const { q, minPrice, maxPrice, offset = 0, limit = 20 } = query;
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      throw new BadRequestException(
        'Minimum price must be less than or equal to maximum price',
      );
    }
    if (q && offset >= PRODUCT_SEARCH_WINDOW) {
      throw new BadRequestException(
        `offset must not be greater than ${PRODUCT_SEARCH_WINDOW - 1}`,
      );
    }
    const ids = q
      ? (await this.findIds(q, 0, PRODUCT_SEARCH_WINDOW)).filter((id) =>
          isUUID(id),
        )
      : undefined;
    const { matches, total, categories, options, highestPrice } =
      await this.marketplaceProducts.search(ids, query);
    const cards = await this.products.findPublishedSearchCards(
      matches.map(({ id }) => id),
    );
    const prices = new Map(matches.map(({ id, ...price }) => [id, price]));
    return {
      items: cards.map((card) => ({ ...card, ...prices.get(card.id) })),
      total,
      filters: { categories, options, highestPrice },
      nextOffset: offset + limit < total ? offset + limit : null,
    };
  }

  private async search(
    { q, offset = 0, limit = 20 }: PublicProductSearchQueryDto,
    scope?: { id: string; slug: string },
  ): Promise<PublicProductSearchResponseDto> {
    const requestLimit = Math.min(limit + 1, PRODUCT_SEARCH_WINDOW - offset);
    const hits = await this.findIds(q, offset, requestLimit, scope?.id);
    return {
      items: await this.products.findPublishedSearchCards(
        hits.slice(0, limit).filter((id) => isUUID(id)),
        scope,
      ),
      nextOffset: hits.length > limit ? offset + limit : null,
    };
  }

  private async findIds(
    q: string,
    offset: number,
    limit: number,
    storeId?: string,
  ) {
    try {
      return await this.index.findIds(q, offset, limit, storeId);
    } catch (cause) {
      throw new ServiceUnavailableException(
        'Product search is temporarily unavailable',
        { cause },
      );
    }
  }
}
