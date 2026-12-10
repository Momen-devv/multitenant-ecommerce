import { sql } from 'drizzle-orm';
import { orderStatus } from '@/infrastructure/database/schema/orders.schema';
import type { AnalysisChartDto, AnalysisRowDto } from '../dto/analysis.dto';
import {
  isoTimestamp,
  label,
  metric,
  reportOrderEnvironment,
  type ReportQuery,
} from './report-query';

const placedAt = sql`o.created_at`;
const paidAt = sql`case when o.payment_method = 'cash_on_delivery' then o.delivered_at else o.created_at end`;
const collected = sql`(o.payment_method = 'online' or o.delivered_at is not null) and o.payment_status <> 'unpaid'`;
const unshipped = sql`o.status in ('placed', 'preparing')`;
const unpaidCod = sql`o.payment_method = 'cash_on_delivery' and o.payment_status = 'unpaid'`;

type OrderRow = {
  id: string;
  status: string;
  payment_status: string;
  payment_method: string;
  currency: string;
  total: number;
  placed_at: string;
  payment_review_required: boolean;
};
type StockRow = {
  id: string;
  product_id: string;
  name: string;
  title: string;
  available: number;
  reserved: number;
};

export async function ownerReport(
  query: ReportQuery,
  view: 'overview' | 'sales-orders' | 'products-inventory',
  storeId: string,
  storeCurrency: string,
  environment: 'sandbox' | 'live' | undefined,
) {
  const sales = view === 'sales-orders';
  const products = view === 'products-inventory';
  const method = sales ? query.options.method : undefined;
  const requestedCurrency = products
    ? undefined
    : query.options.currency?.toLowerCase();
  const storeScope = sql`o.store_id = ${storeId} and ${reportOrderEnvironment(environment)}`;
  const scoped = sql`${storeScope} ${method ? sql`and o.payment_method = ${method}` : sql``}`;
  const filtered = sql`${scoped} ${requestedCurrency ? sql`and lower(o.currency) = ${requestedCurrency}` : sql``}`;
  const placed = sql`${query.during(placedAt)} and ${filtered}`;
  const paid = sql`${query.during(paidAt)} and ${collected} and ${filtered}`;
  const stock = sql`
    select v.id, v.product_id, p.name, v.title, v.on_hand - v.reserved as available, v.reserved
    from product_variants v join products p on p.store_id = v.store_id and p.id = v.product_id
    where v.store_id = ${storeId} and p.status = 'published' and v.status = 'active'
      and v.inventory_policy = 'tracked'
  `;
  const filters = query.options;
  const coverageNotice = environment
    ? undefined
    : 'Online payment reporting is unavailable. Order and sales figures cover cash on delivery only. Inventory counts include all tracked stock.';
  if (!environment && method === 'online') {
    return query.report({
      metrics: [],
      charts: [],
      tables: [],
      coverageNotice,
    });
  }
  const coverage = [
    ...(environment
      ? [
          `Online collections use the order creation time and the recorded ${environment} payment environment. Online orders with no recorded environment are excluded.`,
        ]
      : []),
    'Cash-on-delivery collections use the delivery time.',
  ];

  const stockTable = () => {
    const segment =
      filters.table === 'stock' &&
      ['out', 'low'].includes(filters.segment ?? '')
        ? filters.segment
        : undefined;
    const sorting = {
      available: sql`available asc`,
      reserved: sql`reserved desc`,
      product: sql`name asc, title asc`,
    };
    return query.table<StockRow>({
      id: 'stock',
      title: 'Stock needing attention · Now',
      segment,
      columns: ['Product', 'Variant', 'Available', 'Reserved'],
      source: sql`select * from (${stock}) s where s.available <= 5
        and ${segment ? sql`s.available ${segment === 'out' ? sql`= 0` : sql`> 0`}` : sql`true`}`,
      order: sql`(available = 0) desc, ${sorting[filters.stockSort ?? 'available']}, id`,
      row: (entry) => ({
        id: entry.id,
        productId: entry.product_id,
        label: entry.name,
        target: 'product',
        cells: [entry.title, String(entry.available), String(entry.reserved)],
      }),
    });
  };

  const inventorySummary = async () => {
    const [inventory] = await query.rows<{
      healthy: number;
      low: number;
      out: number;
    }>(sql`
      select count(*) filter (where available > 5)::int as healthy,
        count(*) filter (where available between 1 and 5)::int as low,
        count(*) filter (where available = 0)::int as out from (${stock}) s
    `);
    const chart: AnalysisChartDto = {
      title: 'Inventory availability',
      description:
        'Current available stock for active, tracked variants of published products.',
      kind: 'horizontal',
      table: 'stock',
      points: [
        { label: 'In stock (6+ units)', value: inventory.healthy },
        {
          label: 'Low stock (1–5 units)',
          value: inventory.low,
          segment: 'low',
        },
        { label: 'Out of stock', value: inventory.out, segment: 'out' },
      ],
    };
    return { ...inventory, chart };
  };

  if (products) {
    const inventory = await inventorySummary();
    const top = await query.rows<{ name: string; units: number }>(sql`
      select coalesce(p.name, max(i.name)) as name, sum(i.quantity)::float8 as units
      from orders o join order_items i on i.order_id = o.id and i.store_id = o.store_id
      left join products p on p.id = i.product_id and p.store_id = i.store_id
      where ${paid} group by i.product_id, p.name order by units desc, name, i.product_id limit 10
    `);
    return query.report({
      metrics: [
        metric(
          'Low-stock variants',
          inventory.low,
          'Active tracked variants of published products with 1–5 units available.',
          'now',
          { table: 'stock', segment: 'low' },
        ),
        metric(
          'Out-of-stock variants',
          inventory.out,
          'Active tracked variants of published products with zero units available.',
          'now',
          { table: 'stock', segment: 'out' },
        ),
      ],
      charts: [
        {
          title: 'Units ordered in paid orders',
          description:
            'Top 10 products by quantity in orders paid in this period. Available stock is on hand minus reserved.',
          kind: 'horizontal',
          points: top.map(({ name, units }) => ({ label: name, value: units })),
        },
        inventory.chart,
      ],
      tables: [await stockTable()],
      coverage,
      coverageNotice,
    });
  }

  const currencies = (
    await query.rows<{ currency: string }>(sql`
    select distinct lower(o.currency) as currency from orders o
    where ${scoped} and (${query.during(placedAt)} or (${query.during(paidAt)} and ${collected})) order by currency
  `)
  ).map((entry) => entry.currency);
  const defaultCurrency = storeCurrency.toLowerCase();
  const totals = await query.rows<{
    currency: string;
    gross: number;
    refunded: number;
    orders: number;
  }>(sql`
    select lower(o.currency) as currency, sum(o.total)::float8 as gross, sum(o.refunded_amount)::float8 as refunded, count(*)::int as orders
    from orders o where ${paid} group by 1 order by 1
  `);
  const chartCurrencies = totals.map((entry) => entry.currency);
  const preferredChartCurrency = filters.chartCurrency?.toLowerCase();
  const currency =
    requestedCurrency ??
    [preferredChartCurrency, defaultCurrency].find(
      (code) => code !== undefined && chartCurrencies.includes(code),
    ) ??
    chartCurrencies[0] ??
    defaultCurrency;
  const money = (
    name: string,
    value: number | null,
    definition: string,
    currencyCode: string,
  ) =>
    metric(name, value, definition, 'period', {
      format: 'money',
      currency: currencyCode,
    });
  const moneyMetrics = (
    totals.length ? totals : [{ currency, gross: 0, refunded: 0, orders: 0 }]
  ).flatMap((entry) => [
    money(
      'Recorded sales',
      entry.gross,
      'Confirmed order totals paid in this period.',
      entry.currency,
    ),
    ...(sales
      ? [
          money(
            'Refunds on orders paid in this period',
            entry.refunded,
            'Recorded refunds to date on this paid cohort. Prior periods can change.',
            entry.currency,
          ),
          money(
            'Sales after recorded refunds',
            entry.gross - entry.refunded,
            'Recorded sales less the recorded refunds on those orders.',
            entry.currency,
          ),
        ]
      : []),
    money(
      'Average paid order value',
      entry.orders ? Math.round(entry.gross / entry.orders) : null,
      'Recorded sales divided by paid orders.',
      entry.currency,
    ),
  ]);
  const states = await query.rows<{
    status: string;
    total: number;
    unpaid_cod: number;
  }>(sql`
    select o.status, count(*)::int as total, count(*) filter (where ${unpaidCod})::int as unpaid_cod
    from orders o where ${placed} group by o.status order by o.status
  `);
  const orderSegment =
    filters.table === 'placed-orders' &&
    (filters.segment === 'unpaid_cod' ||
      orderStatus.enumValues.some((status) => status === filters.segment))
      ? filters.segment
      : undefined;
  const salesTrend = await query.trend({
    title: 'Recorded sales',
    description: 'Confirmed collections by recorded payment date.',
    kind: 'line',
    currency,
    step: query.options.days === 90 ? 7 : 1,
    source: sql`select ${paidAt} as occurred_at, o.total as amount from orders o where ${paid} and lower(o.currency) = ${currency}`,
  });
  const orderTrend = await query.trend({
    title: 'Order volume',
    description: 'Orders grouped by when they were placed.',
    kind: 'bars',
    step: query.options.days === 90 ? 7 : 1,
    source: sql`select ${placedAt} as occurred_at, 1 as amount from orders o where ${placed}`,
  });
  const fulfillmentChart: AnalysisChartDto = {
    title: 'Orders by current fulfillment status',
    description: 'Current status of orders placed in the selected dates.',
    kind: 'horizontal',
    table: 'placed-orders',
    points: states.map(({ status, total }) => ({
      label: label(status),
      value: total,
      segment: status,
    })),
  };
  const orderTable = (
    id: string,
    title: string,
    condition: ReturnType<typeof sql>,
    oldest: boolean,
    segment?: string,
  ) =>
    query.table<OrderRow>({
      id,
      title,
      segment,
      columns: ['Order', 'Placed', 'Fulfillment', 'Payment', 'Method', 'Total'],
      source: sql`select o.id, o.status, o.payment_status, o.payment_method, o.currency, o.total, o.created_at as placed_at
      from orders o where ${condition}`,
      order: oldest ? sql`placed_at, id` : sql`placed_at desc, id`,
      row: (entry): AnalysisRowDto => ({
        id: entry.id,
        label: entry.id,
        target: 'order',
        cells: [
          isoTimestamp(entry.placed_at),
          label(entry.status),
          label(entry.payment_status),
          label(entry.payment_method),
          formatMinor(entry.total, entry.currency),
        ],
      }),
    });
  const placedTable = await orderTable(
    'placed-orders',
    orderSegment === 'unpaid_cod'
      ? 'Unpaid cash-on-delivery orders placed in this period'
      : orderSegment
        ? `${label(orderSegment)} orders placed in this period`
        : 'Orders placed in this period',
    sql`${placed} and ${orderSegment === 'unpaid_cod' ? unpaidCod : orderSegment ? sql`o.status = ${orderSegment}` : sql`true`}`,
    false,
    orderSegment,
  );

  if (sales) {
    return query.report({
      currency,
      currencies,
      chartCurrencies,
      coverageNotice,
      coverage: [
        ...coverage,
        'Refunds are recorded to date for the paid cohort. Uncollected cash-on-delivery returns count as placed orders with zero recorded sales or refunds. Manual cash refunds are outside coverage.',
      ],
      metrics: [
        metric(
          'Orders placed',
          states.reduce((sum, state) => sum + state.total, 0),
          'Order creation date, including later cancellations and returns.',
          'period',
          { table: 'placed-orders' },
        ),
        metric(
          'Unpaid cash-on-delivery orders',
          states.reduce((sum, state) => sum + state.unpaid_cod, 0),
          'Orders placed in this period currently marked unpaid, including cancelled or returned orders.',
          'period',
          { table: 'placed-orders', segment: 'unpaid_cod' },
        ),
        ...moneyMetrics,
      ],
      charts: [salesTrend, fulfillmentChart, orderTrend],
      tables: [
        await orderTable(
          'payment-review',
          'Payment review required · Now',
          sql`${storeScope} and o.payment_review_required`,
          true,
        ),
        placedTable,
      ],
    });
  }

  const awaiting = await orderTable(
    'awaiting-shipment',
    'Orders awaiting shipment · Now',
    sql`${storeScope} and ${unshipped}`,
    true,
  );
  const inventory = await inventorySummary();
  return query.report({
    currency,
    currencies,
    chartCurrencies,
    coverage,
    coverageNotice,
    metrics: [
      metric(
        'Orders placed',
        states.reduce((sum, state) => sum + state.total, 0),
        'Orders created in the selected dates.',
        'period',
        { table: 'placed-orders' },
      ),
      ...moneyMetrics,
      metric(
        'Orders awaiting shipment',
        awaiting.total,
        'Orders currently placed or preparing.',
        'now',
        { table: 'awaiting-shipment' },
      ),
    ],
    charts: [salesTrend, orderTrend, fulfillmentChart, inventory.chart],
    tables: [awaiting, await stockTable(), placedTable],
  });
}

function formatMinor(amount: number, currency: string) {
  const formatter = new Intl.NumberFormat('en', {
    style: 'currency',
    currency: currency.toUpperCase(),
    currencyDisplay: 'code',
  });
  return formatter.format(
    amount / 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2),
  );
}
