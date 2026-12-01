import {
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
import { PublicProductSearchQueryDto } from '../dto/request/public-product-search-query.dto';
import { PublicProductSearchResponseDto } from '../dto/response/product-search-response.dto';
import { PublicProductsRepository } from '../repos/public-products.repository';

@Injectable()
export class PublicProductSearchService {
  constructor(
    private readonly index: ProductSearchIndex,
    private readonly stores: StorefrontCacheContextReader,
    private readonly products: PublicProductsRepository,
  ) {}

  async storefront(slug: string, query: PublicProductSearchQueryDto) {
    const store = await this.stores.findActive(slug);
    if (!store) throw new NotFoundException('Store not found');
    return this.search(query, { id: store.id, slug });
  }

  marketplace(query: PublicProductSearchQueryDto) {
    return this.search(query);
  }

  private async search(
    { q, offset = 0, limit = 20 }: PublicProductSearchQueryDto,
    scope?: { id: string; slug: string },
  ): Promise<PublicProductSearchResponseDto> {
    const requestLimit = Math.min(limit + 1, PRODUCT_SEARCH_WINDOW - offset);
    let hits: string[];
    try {
      hits = await this.index.findIds(q, offset, requestLimit, scope?.id);
    } catch (cause) {
      throw new ServiceUnavailableException(
        'Product search is temporarily unavailable',
        { cause },
      );
    }
    const ids = hits.slice(0, limit).filter((id) => isUUID(id));
    return {
      items: await this.products.findPublishedSearchCards(ids, scope),
      nextOffset: hits.length > limit ? offset + limit : null,
    };
  }
}
