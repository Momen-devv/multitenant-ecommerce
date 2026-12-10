import {
  Inject,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { sql } from 'drizzle-orm';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import { stripeConfig } from '@/core/config';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import type { ActiveStoreContext } from '@/common/guards/active-store.guard';
import type {
  AnalysisQueryDto,
  AnalysisReportDto,
  AnalysisSubscriptionDetailDto,
  OwnerReport,
  PlatformReport,
} from '../dto/analysis.dto';
import {
  isoTimestamp,
  ReportQuery,
  type AnalysisDatabase,
} from '../queries/report-query';
import {
  platformOverview,
  platformSubscriptions,
  storesAndUsers,
} from '../queries/platform-reports';
import { ownerReport } from '../queries/owner-reports';
import { storefrontReport } from '../queries/storefront-report';

function analysisEnabled(scope: 'admin' | 'owner') {
  const flag =
    scope === 'admin'
      ? process.env.ANALYSIS_ADMIN_ENABLED
      : process.env.ANALYSIS_OWNER_ENABLED;
  return flag === undefined
    ? process.env.NODE_ENV !== 'production'
    : flag === 'true';
}

@Injectable()
export class AnalysisService {
  private readonly pending = new Map<string, Promise<AnalysisReportDto>>();

  constructor(
    @Inject(DATABASE) private readonly db: AnalysisDatabase,
    @Inject(stripeConfig.KEY)
    private readonly stripe: ConfigType<typeof stripeConfig>,
    private readonly logger: LoggerService,
  ) {}

  platform(view: PlatformReport, options: AnalysisQueryDto) {
    return this.run('admin', view, options, (query) => {
      switch (view) {
        case 'overview':
          return platformOverview(query, this.environment);
        case 'stores-users':
          return storesAndUsers(query, this.environment);
        case 'subscriptions':
          return platformSubscriptions(query);
      }
    });
  }

  owner(
    view: OwnerReport,
    options: AnalysisQueryDto,
    store: ActiveStoreContext,
  ) {
    const pilot = process.env.ANALYSIS_OWNER_PILOT_STORE_IDS;
    if (
      pilot !== undefined &&
      !pilot.split(',').some((id) => id.trim() === store.storeId)
    ) {
      throw new NotFoundException();
    }
    return this.run(
      'owner',
      view,
      options,
      (query) =>
        view === 'storefront'
          ? storefrontReport(query, store.storeId)
          : ownerReport(
              query,
              view,
              store.storeId,
              store.currency,
              this.environment,
            ),
      store.storeId,
    );
  }

  async subscription(
    storeId: string,
    subscriptionId?: string,
  ): Promise<AnalysisSubscriptionDetailDto> {
    if (!analysisEnabled('admin')) throw new NotFoundException();
    const [row] = (
      await this.db.execute<{
        id: string;
        plan: string;
        interval: string;
        status: string;
        period_end: string | null;
        cancel_at: string | null;
        cancel_at_period_end: boolean;
      }>(sql`
      select sub.id, p.name as plan, pp.interval, sub.status, sub.current_period_end as period_end,
        sub.cancel_at, sub.cancel_at_period_end
      from subscriptions sub join plan_prices pp on pp.id = sub.plan_price_id join plans p on p.id = pp.plan_id
      where sub.store_id = ${storeId} ${subscriptionId ? sql`and sub.id = ${subscriptionId}` : sql``}
      order by (sub.status in ('canceled', 'incomplete_expired')) asc, sub.created_at desc, sub.id limit 1
    `)
    ).rows;
    if (!row && subscriptionId)
      throw new NotFoundException('Subscription not found for this store.');
    return {
      subscription: row
        ? {
            id: row.id,
            plan: row.plan,
            interval: row.interval,
            status: row.status,
            periodEnd: row.period_end ? isoTimestamp(row.period_end) : null,
            cancelAt: row.cancel_at ? isoTimestamp(row.cancel_at) : null,
            cancelAtPeriodEnd: row.cancel_at_period_end,
          }
        : null,
    };
  }

  private get environment() {
    if (!this.stripe.connectSandboxMode) return 'live';
    if (process.env.NODE_ENV !== 'production') return 'sandbox';
    // Production reports cannot publish online counts from sandbox checkout.
    return undefined;
  }

  private async run(
    scope: 'admin' | 'owner',
    view: string,
    options: AnalysisQueryDto,
    build: (query: ReportQuery) => Promise<AnalysisReportDto>,
    storeId?: string,
  ) {
    if (!analysisEnabled(scope)) throw new NotFoundException();
    const {
      days,
      zone,
      method,
      currency,
      chartCurrency,
      table,
      page,
      segment,
      stockSort,
      refresh,
    } = options;
    const key = JSON.stringify([
      scope,
      view,
      storeId,
      this.environment,
      days,
      zone,
      method,
      currency?.toLowerCase(),
      chartCurrency?.toLowerCase(),
      table,
      page,
      segment,
      stockSort,
    ]);
    const start = performance.now();
    const existing = this.pending.get(key);
    const meta = {
      scope,
      report: view,
      refresh: refresh === '1',
      drillDown: Boolean(table),
      coalesced: Boolean(existing),
    };
    let operation = existing;
    try {
      if (!operation) {
        if (this.pending.size >= 3)
          throw new ServiceUnavailableException(
            'Reports are busy. Try again shortly.',
          );
        operation = this.db.transaction(
          async (tx) => {
            await tx.execute(sql`set local statement_timeout = '1500ms'`);
            await tx.execute(sql`set local time zone 'UTC'`);
            const query = await ReportQuery.create(tx, options, new Date());
            return build(query);
          },
          { isolationLevel: 'repeatable read', accessMode: 'read only' },
        );
        this.pending.set(key, operation);
      }
      const report = await operation;
      this.logger.log('Analysis report built', AnalysisService.name, {
        ...meta,
        durationMs: Math.round(performance.now() - start),
      });
      return report;
    } catch (error) {
      let failure: unknown = error;
      while (failure instanceof Error && failure.cause) failure = failure.cause;
      const timeout =
        typeof failure === 'object' &&
        failure !== null &&
        'code' in failure &&
        failure.code === '57014';
      this.logger.warn('Analysis report failed', AnalysisService.name, {
        ...meta,
        timeout,
        durationMs: Math.round(performance.now() - start),
      });
      if (timeout)
        throw new ServiceUnavailableException(
          'The report took too long. Try again shortly.',
        );
      throw error;
    } finally {
      if (!existing && this.pending.get(key) === operation)
        this.pending.delete(key);
    }
  }
}
