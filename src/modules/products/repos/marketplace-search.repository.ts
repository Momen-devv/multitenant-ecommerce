import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { USD_CURRENCY } from '@/common/commerce/currency';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import {
  InventoryPolicy,
  ProductStatus,
  ProductVariantStatus,
  StoreStatus,
} from '@/common/enums';
import type * as schema from '@/infrastructure/database/schema/schema';
import type { MarketplaceProductSearchQueryDto } from '../dto/request/public-product-search-query.dto';
import type { MarketplaceSearchFiltersDto } from '../dto/response/product-search-response.dto';

type SearchPage = {
  categories: MarketplaceSearchFiltersDto['categories'];
  options: MarketplaceSearchFiltersDto['options'];
  highestPrice: MarketplaceSearchFiltersDto['highestPrice'];
  total: number;
  matches: { id: string; price: number; compareAtPrice: number | null }[];
};

@Injectable()
export class MarketplaceSearchRepository {
  constructor(
    @Inject(DATABASE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async search(
    ids: string[] | undefined,
    {
      category,
      values,
      minPrice,
      maxPrice,
      inStock,
      sort,
      offset = 0,
      limit = 20,
    }: MarketplaceProductSearchQueryDto,
  ): Promise<SearchPage> {
    if (ids?.length === 0)
      return {
        total: 0,
        matches: [],
        categories: [],
        options: [],
        highestPrice: null,
      };

    const hits = ids
      ? sql`join jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb)
          with ordinality as hits(id, rank) on p.id = hits.id::uuid`
      : sql.empty();
    const rank = ids
      ? sql`hits.rank`
      : sql`row_number() over (order by p.published_at desc, p.id desc)`;
    const valueIds = [...new Set(values?.split(',') ?? [])];
    const order = {
      relevance: sql`rank`,
      'price-asc': sql`usd_price asc nulls last, rank`,
      'price-desc': sql`usd_price desc nulls last, rank`,
    }[sort ?? 'relevance'];

    const { rows } = await this.db.execute<SearchPage>(sql`
      with recursive candidates as (
        select p.id, p.catalog_category_id, p.gender_value_id, p.age_group_value_id,
          s.default_currency, ${rank} as rank
        from products p
        ${hits}
        join "store" s on s.id = p.store_id and s.status = ${StoreStatus.ACTIVE}
        where p.status = ${ProductStatus.PUBLISHED}
      ),
      variants as (
        select v.id as variant_id, c.id, c.catalog_category_id, c.rank, v.price,
          case when c.default_currency = ${USD_CURRENCY} then v.price end as usd_price,
          v.compare_at_price,
          (v.inventory_policy = ${InventoryPolicy.UNTRACKED} or v.on_hand > v.reserved) as in_stock,
          array_remove(array[c.gender_value_id, c.age_group_value_id], null) || array(
            select ov.catalog_value_id
            from product_variant_option_values vo
            join product_option_values ov on ov.id = vo.option_value_id
            where vo.variant_id = v.id and ov.catalog_value_id is not null
          ) as value_ids
        from candidates c
        join product_variants v on v.product_id = c.id and v.status = ${ProductVariantStatus.ACTIVE}
      ),
      category_facets as (
        select cat.id, cat.name, cat.slug, cat.parent_id
        from catalog_categories cat
        where cat.id in (select catalog_category_id from variants)
        union
        select parent.id, parent.name, parent.slug, parent.parent_id
        from catalog_categories parent
        join category_facets child on parent.id = child.parent_id
      ),
      descendants as (
        select id from category_facets where slug = ${category ?? null}
        union all
        select child.id
        from category_facets child join descendants parent on child.parent_id = parent.id
      ),
      category_ancestors as (
        select id as category_id, id as ancestor_id, parent_id from category_facets
        union all
        select child.category_id, parent.id, parent.parent_id
        from category_ancestors child
        join category_facets parent on parent.id = child.parent_id
      ),
      selected_values as (
        select id, option_id
        from catalog_values
        where id in (select jsonb_array_elements_text(${JSON.stringify(valueIds)}::jsonb))
      ),
      selected_options as (
        select option_id, array_agg(id) as ids from selected_values group by option_id
      ),
      available as (
        select * from variants
        where true
          ${minPrice !== undefined ? sql`and usd_price >= ${minPrice}` : sql.empty()}
          ${maxPrice !== undefined ? sql`and usd_price <= ${maxPrice}` : sql.empty()}
          ${inStock ? sql`and in_stock` : sql.empty()}
      ),
      category_counts as (
        select ancestor.ancestor_id, count(*)::int as count
        from (select distinct id, catalog_category_id from available) products
        join category_ancestors ancestor on ancestor.category_id = products.catalog_category_id
        group by ancestor.ancestor_id
      ),
      eligible as (
        select v.*, array(
          select o.option_id from selected_options o where not (o.ids && v.value_ids)
        ) as unmatched_options
        from available v
        ${category ? sql`where catalog_category_id in (select id from descendants)` : sql.empty()}
      ),
      matched as (
        select distinct on (id) id, price, compare_at_price, usd_price, rank
        from eligible v
        where (select count(*) from selected_values) = ${valueIds.length}
          and cardinality(v.unmatched_options) = 0
        order by id, price, variant_id
      ),
      page as (
        select * from matched order by ${order} limit ${limit} offset ${offset}
      ),
      available_values as (
        select val.id
        from eligible v
        cross join lateral unnest(v.value_ids) as present(id)
        join catalog_values val on val.id = present.id
        where v.unmatched_options <@ array[val.option_id]
          ${
            category
              ? sql`and exists (
            select from catalog_category_options allowed
            where allowed.category_id = v.catalog_category_id and allowed.option_id = val.option_id
          )`
              : sql`and val.option_id in (select option_id from selected_options)`
          }
        union
        select id from selected_values
      ),
      option_facets as (
        select o.id, o.name, jsonb_agg(
          jsonb_build_object('id', val.id, 'name', val.name)
          order by val.name, val.id
        ) as values
        from available_values present
        join catalog_values val on val.id = present.id
        join catalog_options o on o.id = val.option_id
        group by o.id
      )
      select
        (select count(*)::int from matched) as total,
        (select max(usd_price) from variants) as "highestPrice",
        coalesce((select jsonb_agg(
          jsonb_build_object('id', id, 'price', price, 'compareAtPrice', compare_at_price)
          order by ${order}
        ) from page), '[]'::jsonb) as matches,
        coalesce((select jsonb_agg(
          jsonb_build_object('id', cat.id, 'name', cat.name, 'slug', cat.slug,
            'parentId', cat.parent_id, 'count', coalesce(counts.count, 0))
        ) from category_facets cat
        left join category_counts counts on counts.ancestor_id = cat.id), '[]'::jsonb) as categories,
        coalesce((select jsonb_agg(to_jsonb(o) order by name, id)
          from option_facets o), '[]'::jsonb) as options
    `);
    return rows[0];
  }
}
