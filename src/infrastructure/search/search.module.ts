import { Module, Global } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import { Meilisearch } from 'meilisearch';
import { searchConfig } from '@/core/config';
import { SEARCH_CLIENT } from './search.constants';
import { SearchService } from './search.service';
import { ProductSearchIndex } from './product-search.index';

@Global()
@Module({
  providers: [
    {
      provide: SEARCH_CLIENT,
      inject: [searchConfig.KEY],
      useFactory: (config: ConfigType<typeof searchConfig>) => {
        return new Meilisearch({
          host: config.host,
          apiKey: config.apiKey,
          timeout: 5_000,
        });
      },
    },
    SearchService,
    ProductSearchIndex,
  ],
  exports: [SearchService, ProductSearchIndex],
})
export class SearchModule {}
