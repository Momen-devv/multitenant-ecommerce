import { Injectable } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';
import { SearchService } from '@/infrastructure/search/search.service';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import { withTimeout } from '@/common/utils/with-timeout';

@Injectable()
export class MeilisearchHealthIndicator {
  constructor(
    private readonly searchService: SearchService,
    private readonly healthIndicatorService: HealthIndicatorService,
    private readonly logger: LoggerService,
  ) {}

  async pingCheck(key: string) {
    const indicator = this.healthIndicatorService.check(key);

    try {
      const isHealthy = await withTimeout(
        this.searchService.isHealthy(),
        3000,
        'Meilisearch health check timeout',
      );
      if (!isHealthy) {
        return indicator.down({ message: 'Meilisearch is unavailable' });
      }
      return indicator.up();
    } catch (error) {
      this.logger.error(
        `${key} health check failed`,
        error,
        MeilisearchHealthIndicator.name,
      );
      return indicator.down({ message: 'Connection failed' });
    }
  }
}
