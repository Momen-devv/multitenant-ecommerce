import { BadRequestException } from '@nestjs/common';
import { sql, type SQL } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type * as schema from '@/infrastructure/database/schema/schema';
import type {
  AnalysisChartDto,
  AnalysisMetricDto,
  AnalysisPeriodDto,
  AnalysisQueryDto,
  AnalysisReportDto,
  AnalysisRowDto,
  AnalysisTableDto,
} from '../dto/analysis.dto';

export type AnalysisDatabase = NodePgDatabase<typeof schema>;
export type AnalysisTransaction = Parameters<
  Parameters<AnalysisDatabase['transaction']>[0]
>[0];

export const pageSize = 15;

type Range = { start: string; end: string };

export class ReportQuery {
  private constructor(
    private readonly db: AnalysisTransaction,
    readonly options: AnalysisQueryDto,
    readonly time: string,
    readonly period: AnalysisPeriodDto,
    readonly previous: Range,
    private readonly firstDay: string,
  ) {}

  static async create(
    db: AnalysisTransaction,
    options: AnalysisQueryDto,
    time: Date,
  ) {
    const zone = options.zone ?? process.env.ANALYSIS_REPORTING_ZONE ?? 'UTC';
    try {
      // PostgreSQL also accepts offsets and abbreviations. Use named zones here.
      if (!/^(?:UTC|[A-Za-z][A-Za-z0-9_+/-]*\/[A-Za-z0-9_+/-]+)$/.test(zone)) {
        throw new Error('Invalid time zone name');
      }
      new Intl.DateTimeFormat('en', { timeZone: zone });
    } catch {
      throw new BadRequestException('Choose a valid IANA time zone.');
    }
    const [bounds] = (
      await db.execute<{
        first_day: string;
        start_at: string;
        end_at: string;
        previous_start: string;
        previous_end: string;
      }>(sql`
      with local_clock as (
        select timezone(${zone}, ${time.toISOString()}::timestamptz) as wall_time
      ), days as (
        select wall_time, wall_time::date + 1 - ${options.days}::int as first_day from local_clock
      )
      select to_char(first_day, 'YYYY-MM-DD') as first_day,
        first_day::timestamp at time zone ${zone} as start_at,
        (wall_time::date + 1)::timestamp at time zone ${zone} as end_at,
        (first_day - ${options.days}::int)::timestamp at time zone ${zone} as previous_start,
        (wall_time - ${options.days}::int * interval '1 day') at time zone ${zone} as previous_end
      from days
    `)
    ).rows;
    const through = time.toISOString();
    return new ReportQuery(
      db,
      options,
      through,
      {
        zone,
        days: options.days,
        start: isoTimestamp(bounds.start_at),
        end: isoTimestamp(bounds.end_at),
        through,
      },
      {
        start: isoTimestamp(bounds.previous_start),
        end: isoTimestamp(bounds.previous_end),
      },
      bounds.first_day,
    );
  }

  async rows<T extends Record<string, unknown>>(statement: SQL): Promise<T[]> {
    return (await this.db.execute<T>(statement)).rows as T[];
  }

  during(column: SQL, previous = false) {
    const { start, end } = previous
      ? this.previous
      : { start: this.period.start, end: this.time };
    return sql`${column} >= ${start}::timestamptz and ${column} < ${end}::timestamptz`;
  }

  async trend({
    title,
    description,
    kind,
    currency,
    source,
    step = 7,
  }: {
    title: string;
    description: string;
    kind: 'bars' | 'line';
    currency?: string;
    source: SQL;
    step?: number;
  }): Promise<AnalysisChartDto> {
    // Every source selects one event timestamp and one amount, filtered to the period.
    const rows = await this.rows<{
      label: string;
      start_at: string;
      end_at: string;
      value: number;
      partial: boolean;
    }>(sql`
      with events as (${source}), amounts as (
        select (timezone(${this.period.zone}, occurred_at)::date - ${this.firstDay}::date) / ${step}::int as bucket,
          sum(amount)::float8 as value from events group by 1
      ), buckets as (
        select bucket, ${this.firstDay}::date + bucket * ${step}::int as first_day,
          ${this.firstDay}::date + least((bucket + 1) * ${step}::int, ${this.options.days}::int) as next_day
        from generate_series(0, (${this.options.days}::int - 1) / ${step}::int) as bucket
      )
      select to_char(first_day, 'YYYY-MM-DD') as label,
        first_day::timestamp at time zone ${this.period.zone} as start_at,
        next_day::timestamp at time zone ${this.period.zone} as end_at,
        next_day::timestamp at time zone ${this.period.zone} > ${this.time}::timestamptz as partial,
        coalesce(amounts.value, 0) as value
      from buckets left join amounts using (bucket) order by bucket
    `);
    return {
      title,
      description,
      kind,
      currency,
      points: rows.map((row) => ({
        label: row.label,
        value: row.value,
        start: isoTimestamp(row.start_at),
        end: isoTimestamp(row.end_at),
        partial: row.partial,
      })),
    };
  }

  async table<T extends Record<string, unknown>>({
    id,
    title,
    columns,
    source,
    order,
    row,
    segment,
  }: {
    id: string;
    title: string;
    columns: string[];
    source: SQL;
    order: SQL;
    row: (entry: T) => AnalysisRowDto;
    segment?: string;
  }): Promise<AnalysisTableDto> {
    const selected = this.options.table === id;
    const requestedPage = selected ? this.options.page : 1;
    const [{ total }] = await this.rows<{ total: number }>(
      sql`select count(*)::int as total from (${source}) as candidates`,
    );
    const page = Math.min(
      requestedPage,
      Math.max(1, Math.ceil(total / pageSize)),
    );
    const entries =
      total === 0
        ? []
        : await this.rows<T>(sql`
      select * from (${source}) as candidates order by ${order}
      limit ${pageSize} offset ${(page - 1) * pageSize}
    `);
    return {
      id,
      title,
      columns,
      rows: entries.map(row),
      total,
      page,
      pageSize,
      segment,
    };
  }

  report(
    data: Pick<AnalysisReportDto, 'metrics' | 'charts' | 'tables'> &
      Partial<AnalysisReportDto>,
  ): AnalysisReportDto {
    return {
      builtAt: this.time,
      period: this.period,
      coverage: [],
      currencies: [],
      ...data,
    };
  }
}

export function metric(
  label: string,
  value: number | null,
  definition: string,
  scope: 'period' | 'now' = 'period',
  options?: Partial<AnalysisMetricDto>,
): AnalysisMetricDto {
  return { label, value, definition, scope, ...options };
}

export function label(value: string) {
  return value
    .replaceAll('_', ' ')
    .replace(/^./, (letter) => letter.toUpperCase());
}

export function isoTimestamp(value: string) {
  // Drizzle's raw PostgreSQL queries return timestamp columns as strings.
  return new Date(value).toISOString();
}

export function reportOrderEnvironment(
  environment: 'sandbox' | 'live' | undefined,
) {
  if (!environment) return sql`o.payment_method = 'cash_on_delivery'`;
  return sql`(o.payment_method = 'cash_on_delivery' or exists (
    select 1 from checkout_attempts a where a.id = o.attempt_id and a.store_id = o.store_id and a.payment_environment = ${environment}
  ))`;
}
