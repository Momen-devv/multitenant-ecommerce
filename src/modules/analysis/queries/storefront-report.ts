import { sql } from 'drizzle-orm';
import { metric, type ReportQuery } from './report-query';

type RankedProduct = { id: string; name: string; people: number };

export async function storefrontReport(query: ReportQuery, storeId: string) {
  // Keep both ends of a UTC-day bucket so the reporting zone can cut across it.
  const visits = sql`
    select user_id, product_id from storefront_views
    where store_id = ${storeId}
      and last_viewed_at >= ${query.period.start}::timestamptz
      and first_viewed_at < ${query.time}::timestamptz
  `;
  const [audience] = await query.rows<{ store: number; products: number }>(sql`
    select count(distinct user_id)::int as store,
      count(distinct user_id) filter (where product_id is not null)::int as products
    from (${visits}) v
  `);
  const favorites = await query.table<RankedProduct>({
    id: 'top-favorites',
    title: 'Most favorited products · Now',
    columns: ['Product', 'Accounts that saved it'],
    source: sql`
      select p.id, p.name, count(*)::int as people
      from products p join product_favorites f on f.product_id = p.id
      where p.store_id = ${storeId} and p.status = 'published'
      group by p.id, p.name
    `,
    order: sql`people desc, name, id`,
    row: ({ id, name, people }) => ({
      id,
      label: name,
      target: 'product',
      cells: [String(people)],
    }),
  });
  const products = await query.table<RankedProduct>({
    id: 'top-viewed-products',
    title: 'Most viewed products',
    columns: ['Product', 'Unique viewers'],
    source: sql`
      select p.id, p.name, count(distinct v.user_id)::int as people
      from (${visits}) v join products p on p.id = v.product_id and p.store_id = ${storeId}
      group by p.id, p.name
    `,
    order: sql`people desc, name, id`,
    row: ({ id, name, people }) => ({
      id,
      label: name,
      target: 'product',
      cells: [String(people)],
    }),
  });
  return query.report({
    metrics: [
      metric(
        'Unique store visitors',
        audience.store,
        'Distinct signed-in accounts that opened this storefront or one of its product pages in the selected period.',
      ),
      metric(
        'Unique product viewers',
        audience.products,
        'Distinct signed-in accounts that opened at least one product detail page in this store in the selected period.',
      ),
    ],
    charts: [],
    tables: [favorites, products],
    coverage: [
      'Visitor counts start when view tracking is enabled. They include signed-in visits and exclude the store’s owner and staff.',
      'The favorites ranking counts accounts that currently have each published product saved. Date filters apply to views.',
    ],
  });
}
