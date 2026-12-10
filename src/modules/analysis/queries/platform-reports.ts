import { sql } from 'drizzle-orm';
import { StoreStatus } from '@/common/enums';
import type { AnalysisChartDto, AnalysisRowDto } from '../dto/analysis.dto';
import {
  isoTimestamp,
  label,
  metric,
  reportOrderEnvironment,
  type ReportQuery,
} from './report-query';

type StoreRow = {
  id: string;
  name: string;
  created_at: string;
  status: string;
};
type BillingRow = {
  id: string;
  store_id: string;
  name: string;
  plan: string;
  interval: string;
  status: string;
  period_end: string | null;
  scheduled: boolean;
};

const created = sql`s.created_at at time zone 'UTC'`;
const storeColumns = sql`s.id, s.name, s.status, ${created} as created_at`;
const published = sql`exists (select 1 from products p where p.store_id = s.id and p.status = 'published')`;
const currentSubscription = sql`sub.status not in ('canceled', 'incomplete_expired')`;
const billings = sql`
  select sub.id, sub.store_id, s.name, p.name as plan, p.code as plan_code, pp.interval, sub.status,
    sub.current_period_end as period_end,
    (sub.cancel_at_period_end or sub.cancel_at is not null) as scheduled
  from subscriptions sub join store s on s.id = sub.store_id
  join plan_prices pp on pp.id = sub.plan_price_id join plans p on p.id = pp.plan_id
`;

function billingWorklist(query: ReportQuery, includeUnpaid: boolean) {
  return query.table<BillingRow>({
    id: 'billing',
    title: includeUnpaid
      ? 'Past-due and unpaid subscriptions · Now'
      : 'Past-due subscriptions · Now',
    columns: [
      'Store',
      'Plan',
      'Interval',
      'Status',
      'Period ends',
      'Scheduled cancellation',
      'Next step',
    ],
    source: sql`${billings} where sub.status = 'past_due' or (${includeUnpaid} and sub.status = 'unpaid')`,
    order: sql`period_end asc nulls last, id`,
    row: (entry) => ({
      id: entry.id,
      label: entry.name,
      target: 'subscription',
      storeId: entry.store_id,
      cells: [
        entry.plan,
        label(entry.interval),
        label(entry.status),
        entry.period_end ? isoTimestamp(entry.period_end) : 'Unavailable',
        entry.scheduled ? 'Scheduled' : '—',
        'Contact the store owner about the outstanding payment',
      ],
    }),
  });
}

function newStores(query: ReportQuery) {
  return query.table<StoreRow>({
    id: 'new-stores',
    title: 'Stores created in this period',
    columns: ['Store', 'Status now', 'Created'],
    source: sql`select ${storeColumns} from store s where ${query.during(created)}`,
    order: sql`created_at desc, id`,
    row: (entry) => ({
      id: entry.id,
      label: entry.name,
      target: 'store',
      cells: [label(entry.status), isoTimestamp(entry.created_at)],
    }),
  });
}

function storeTrend(query: ReportQuery) {
  return query.trend({
    title: 'New stores',
    description: 'Stores created per 7-day bucket.',
    kind: 'bars',
    source: sql`select ${created} as occurred_at, 1 as amount from store s where ${query.during(created)}`,
  });
}

function accountTrend(query: ReportQuery) {
  const at = sql`created_at at time zone 'UTC'`;
  return query.trend({
    title: 'New user accounts',
    description: 'Accounts created per 7-day bucket.',
    kind: 'bars',
    source: sql`select ${at} as occurred_at, 1 as amount from "user" where ${query.during(at)}`,
  });
}

function statusChart(
  title: string,
  description: string,
  states: { status: string; total: number }[],
  table?: string,
): AnalysisChartDto {
  return {
    title,
    description,
    kind: 'horizontal',
    table,
    points: states.map(({ status, total }) => ({
      label: label(status),
      value: total,
      segment: status,
    })),
  };
}

function currentSubscriptionStates(query: ReportQuery) {
  return query.rows<{ status: string; total: number }>(sql`
    select sub.status, count(*)::int as total from subscriptions sub
    where ${currentSubscription}
    group by sub.status order by sub.status
  `);
}

export async function platformOverview(
  query: ReportQuery,
  environment: 'sandbox' | 'live' | undefined,
) {
  const [stores] = await query.rows<{
    current: number;
    previous: number;
  }>(sql`
    select count(*) filter (where ${query.during(created)})::int as current,
      count(*) filter (where ${query.during(created, true)})::int as previous from store s
  `);
  const storeStates = await query.rows<{ status: string; total: number }>(sql`
    select s.status, count(*)::int as total from store s group by s.status order by s.status
  `);
  const subs = await currentSubscriptionStates(query);
  const onboarding = await query.table<
    StoreRow & { catalog_due: boolean; order_due: boolean }
  >({
    id: 'onboarding',
    title: 'Overdue onboarding · Now',
    columns: ['Store', 'Created', 'Reason', 'Next step'],
    source: sql`select * from (
      select ${storeColumns}, (${created} + interval '7 days' <= ${query.time}::timestamptz and not ${published}) as catalog_due,
        (${
          environment
            ? sql`${created} + interval '14 days' <= ${query.time}::timestamptz and not exists (
          select 1 from orders o where o.store_id = s.id and o.created_at < ${query.time}::timestamptz and ${reportOrderEnvironment(environment)}
        )`
            : sql`false`
        }) as order_due
      from store s where s.status = 'active' and ${created} + interval '7 days' <= ${query.time}::timestamptz
    ) as readiness where catalog_due or order_due`,
    order: sql`created_at, id`,
    row: (entry) => ({
      id: entry.id,
      label: entry.name,
      target: 'store',
      cells: [
        isoTimestamp(entry.created_at),
        [
          entry.catalog_due && 'No currently published product after 7 days',
          entry.order_due && 'No first order after 14 days',
        ]
          .filter(Boolean)
          .join(' · '),
        entry.catalog_due
          ? 'Help the owner publish their catalog'
          : 'Review storefront and checkout setup',
      ],
    }),
  });
  return query.report({
    coverageNotice: environment
      ? undefined
      : 'First-order onboarding checks are unavailable until online order coverage is verified. The onboarding queue shows catalog issues.',
    metrics: [
      metric(
        'Active stores',
        storeStates.find(({ status }) => status === 'active')?.total ?? 0,
        'Stores with an active lifecycle status.',
        'now',
      ),
      metric(
        'Stores created',
        stores.current,
        'Compared with the preceding period at the same local cutoff.',
        'period',
        { previous: stores.previous, table: 'new-stores' },
      ),
      metric(
        'Active subscriptions',
        subs.find(({ status }) => status === 'active')?.total ?? 0,
        'Subscriptions locally recorded as active.',
        'now',
      ),
      metric(
        'Past-due subscriptions',
        subs.find(({ status }) => status === 'past_due')?.total ?? 0,
        'Subscriptions locally recorded as past due.',
        'now',
        { table: 'billing' },
      ),
    ],
    charts: [
      await storeTrend(query),
      await accountTrend(query),
      statusChart(
        'Stores by status',
        'Current store lifecycle statuses.',
        storeStates,
      ),
      statusChart(
        'Subscriptions by status',
        'Current status of subscriptions that have yet to terminate.',
        subs,
      ),
    ],
    tables: [
      await billingWorklist(query, false),
      onboarding,
      await newStores(query),
    ],
  });
}

const activationLabels: Record<string, string> = {
  on_time: 'On time',
  late: 'Activated late',
  missed: 'Missed and still waiting',
  in_window: 'Still in the 14-day window',
};

export async function storesAndUsers(
  query: ReportQuery,
  environment: 'sandbox' | 'live' | undefined,
) {
  const activation = sql`
    select ${storeColumns}, first_order.placed_at,
      case when ${created} + interval '14 days' > ${query.time}::timestamptz then 'in_window'
        when first_order.placed_at <= ${created} + interval '14 days' then 'on_time'
        when first_order.placed_at is not null then 'late' else 'missed' end as segment
    from store s left join lateral (
      select min(o.created_at) as placed_at from orders o where o.store_id = s.id and o.created_at < ${query.time}::timestamptz and ${reportOrderEnvironment(environment)}
    ) first_order on true
    where ${query.during(created)}
  `;
  const createdStores = await newStores(query);
  const counts = environment
    ? await query.rows<{ segment: string; total: number }>(
        sql`select segment, count(*)::int as total from (${activation}) a group by segment`,
      )
    : [];
  const periodCount = createdStores.total;
  const count = (key: string) =>
    counts.find(({ segment }) => segment === key)?.total ?? 0;
  const eligible = periodCount - count('in_window');
  const [accounts] = await query.rows<{ total: number }>(
    sql`select count(*)::int as total from "user" where ${query.during(sql`created_at at time zone 'UTC'`)}`,
  );
  const states = await query.rows<{
    status: string;
    total: number;
    ready: number;
  }>(sql`
    select status, count(*)::int as total, count(*) filter (where ${published})::int as ready from store s group by status order by status
  `);
  const withCatalog = states.reduce((sum, item) => sum + item.ready, 0);
  const withoutCatalog = states.reduce(
    (sum, item) => sum + item.total - item.ready,
    0,
  );
  const segment =
    query.options.table === 'activation' &&
    query.options.segment &&
    (query.options.segment === 'eligible' ||
      Object.hasOwn(activationLabels, query.options.segment))
      ? query.options.segment
      : undefined;
  const chart: AnalysisChartDto = {
    title: 'First-order activation',
    description:
      'Stores created in this period, grouped by when they received their first order.',
    kind: 'horizontal',
    table: 'activation',
    points: Object.entries(activationLabels).map(([key, name]) => ({
      label: name,
      value: count(key),
      segment: key,
    })),
  };
  const storeRow = (entry: StoreRow): AnalysisRowDto => ({
    id: entry.id,
    label: entry.name,
    target: 'store',
    cells: [label(entry.status), isoTimestamp(entry.created_at)],
  });
  const catalogSegment =
    query.options.table === 'catalog' &&
    ['published', 'unpublished'].includes(query.options.segment ?? '')
      ? query.options.segment
      : undefined;
  const storeStatus =
    query.options.table === 'store-status' &&
    Object.values(StoreStatus).some(
      (status) => status === query.options.segment,
    )
      ? query.options.segment
      : undefined;

  return query.report({
    coverageNotice: environment
      ? undefined
      : 'First-order activation is unavailable until online order coverage is verified.',
    metrics: [
      metric(
        'Stores created',
        periodCount,
        'Stores created during the selected dates.',
        'period',
        { table: 'new-stores' },
      ),
      metric(
        'User accounts created',
        accounts.total,
        'All user accounts created during the selected dates.',
      ),
      metric(
        '14-day activation rate',
        environment && eligible ? count('on_time') / eligible : null,
        environment
          ? `${count('on_time')} on-time first orders across ${eligible} stores whose 14-day window ended.`
          : 'Requires verified online order coverage.',
        'period',
        environment
          ? { format: 'percent', table: 'activation', segment: 'eligible' }
          : { format: 'percent' },
      ),
      metric(
        'Stores with published products',
        withCatalog,
        'Stores across all statuses with at least one currently published product.',
        'now',
        { table: 'catalog', segment: 'published' },
      ),
    ],
    charts: [
      await storeTrend(query),
      await accountTrend(query),
      ...(environment ? [chart] : []),
      statusChart(
        'Store status · Now',
        'Current store lifecycle statuses.',
        states,
        'store-status',
      ),
      {
        title: 'Published catalog readiness · Now',
        description:
          'Current publication status across stores of all statuses.',
        kind: 'horizontal',
        table: 'catalog',
        points: [
          {
            label: 'Has published products',
            value: withCatalog,
            segment: 'published',
          },
          {
            label: 'No published products',
            value: withoutCatalog,
            segment: 'unpublished',
          },
        ],
      },
    ],
    tables: [
      ...(environment
        ? [
            await query.table<
              StoreRow & { placed_at: string | null; segment: string }
            >({
              id: 'activation',
              title:
                segment === 'eligible'
                  ? 'Stores whose 14-day activation window ended'
                  : segment
                    ? activationLabels[segment]
                    : 'First-order activation',
              segment,
              columns: ['Store', 'Created', 'First order', 'Activation'],
              source: sql`select * from (${activation}) a where ${segment === 'eligible' ? sql`a.segment <> 'in_window'` : segment ? sql`a.segment = ${segment}` : sql`true`}`,
              order: sql`created_at desc, id`,
              row: (entry) => ({
                id: entry.id,
                label: entry.name,
                target: 'store',
                cells: [
                  isoTimestamp(entry.created_at),
                  entry.placed_at
                    ? isoTimestamp(entry.placed_at)
                    : 'No order yet',
                  activationLabels[entry.segment],
                ],
              }),
            }),
          ]
        : []),
      createdStores,
      await query.table<StoreRow & { published: boolean }>({
        id: 'catalog',
        title: 'Published catalog readiness · Now',
        segment: catalogSegment,
        columns: ['Store', 'Status now', 'Created', 'Published products'],
        source: sql`select * from (select ${storeColumns}, ${published} as published from store s) c where ${catalogSegment ? sql`c.published = ${catalogSegment === 'published'}` : sql`true`}`,
        order: sql`created_at desc, id`,
        row: (entry) => ({
          ...storeRow(entry),
          cells: [
            label(entry.status),
            isoTimestamp(entry.created_at),
            entry.published ? 'Yes' : 'No',
          ],
        }),
      }),
      await query.table<StoreRow>({
        id: 'store-status',
        title: storeStatus
          ? `${label(storeStatus)} stores · Now`
          : 'Store status · Now',
        segment: storeStatus,
        columns: ['Store', 'Status now', 'Created'],
        source: sql`select ${storeColumns} from store s where ${storeStatus ? sql`s.status = ${storeStatus}` : sql`true`}`,
        order: sql`created_at desc, id`,
        row: storeRow,
      }),
    ],
  });
}

export async function platformSubscriptions(query: ReportQuery) {
  const states = await currentSubscriptionStates(query);
  type SubscriptionGroup = {
    plan: string;
    plan_code: string;
    interval: string;
    status: string;
    total: number;
  };
  const breakdown = sql`
    select plan, plan_code, interval, status, count(*)::int as total from (${billings} where ${currentSubscription}) b
    group by plan, plan_code, interval, status
  `;
  const groupOrder = sql`total desc, plan, plan_code, interval, status`;
  const groups = await query.rows<SubscriptionGroup>(
    sql`${breakdown} order by ${groupOrder} limit 15`,
  );
  const scheduled = sql`${currentSubscription} and (sub.cancel_at_period_end or sub.cancel_at is not null)`;
  const [totals] = await query.rows<{ scheduled: number; ended: number }>(sql`
    select count(*) filter (where ${scheduled})::int as scheduled,
      count(*) filter (where ${query.during(sql`sub.ended_at`)})::int as ended from subscriptions sub
  `);
  const status =
    query.options.table === 'current-subscriptions' &&
    [
      'incomplete',
      'trialing',
      'active',
      'past_due',
      'unpaid',
      'paused',
    ].includes(query.options.segment ?? '')
      ? query.options.segment
      : undefined;
  const subscriptionsTable = (
    id: string,
    title: string,
    condition: ReturnType<typeof sql>,
    segment?: string,
  ) =>
    query.table<BillingRow>({
      id,
      title,
      segment,
      columns: [
        'Store',
        'Plan',
        'Interval',
        'Status',
        'Period ends',
        'Scheduled cancellation',
      ],
      source: sql`${billings} where ${condition}`,
      order: sql`period_end asc nulls last, id`,
      row: (entry) => ({
        id: entry.id,
        label: entry.name,
        target: 'subscription',
        storeId: entry.store_id,
        cells: [
          entry.plan,
          label(entry.interval),
          label(entry.status),
          entry.period_end ? isoTimestamp(entry.period_end) : 'Unavailable',
          entry.scheduled ? 'Scheduled' : '—',
        ],
      }),
    });
  return query.report({
    metrics: [
      ...['active', 'trialing', 'past_due', 'unpaid'].map((key) =>
        metric(
          label(key),
          states.find(({ status }) => status === key)?.total ?? 0,
          'Local subscription status.',
          'now',
          { table: 'current-subscriptions', segment: key },
        ),
      ),
      metric(
        'Scheduled cancellations',
        totals.scheduled,
        'Current subscriptions set to cancel.',
        'now',
        { table: 'scheduled' },
      ),
      metric(
        'Ended subscriptions',
        totals.ended,
        'Subscriptions whose recorded end date falls in the selected dates.',
        'period',
        { table: 'ended' },
      ),
    ],
    charts: [
      statusChart(
        'Subscriptions by status · Now',
        'Current status across subscriptions that have not terminated.',
        states,
        'current-subscriptions',
      ),
      {
        title: 'Subscriptions by plan and status · Now',
        description:
          'Up to 15 plan, billing interval, and status groups by subscription count.',
        kind: 'horizontal',
        table: 'subscription-breakdown',
        points: groups.map((group) => ({
          label: `${group.plan} (${group.plan_code}) · ${label(group.interval)} · ${label(group.status)}`,
          value: group.total,
        })),
      },
      await query.trend({
        title: 'Ended subscriptions',
        description: 'Recorded ends per 7-day bucket.',
        kind: 'line',
        source: sql`select ended_at as occurred_at, 1 as amount from subscriptions where ${query.during(sql`ended_at`)}`,
      }),
      await query.trend({
        title: 'Completed subscription checkouts',
        description:
          'Checkout attempts grouped by recorded completion per 7-day bucket.',
        kind: 'line',
        source: sql`select completed_at as occurred_at, 1 as amount from subscription_checkout_attempts where ${query.during(sql`completed_at`)}`,
      }),
    ],
    tables: [
      await billingWorklist(query, true),
      await query.table<SubscriptionGroup>({
        id: 'subscription-breakdown',
        title: 'Subscription breakdown by plan, interval, and status · Now',
        columns: ['Plan', 'Billing interval', 'Status', 'Subscriptions'],
        source: breakdown,
        order: groupOrder,
        row: (group) => ({
          id: JSON.stringify([group.plan_code, group.interval, group.status]),
          label: `${group.plan} (${group.plan_code})`,
          cells: [
            label(group.interval),
            label(group.status),
            String(group.total),
          ],
        }),
      }),
      await subscriptionsTable(
        'current-subscriptions',
        'Current subscriptions · Now',
        sql`${currentSubscription} and ${status ? sql`sub.status = ${status}` : sql`true`}`,
        status,
      ),
      await subscriptionsTable(
        'scheduled',
        'Scheduled cancellations · Now',
        scheduled,
      ),
      await subscriptionsTable(
        'ended',
        'Subscriptions ended in this period',
        query.during(sql`sub.ended_at`),
      ),
    ],
  });
}
