import { sql } from 'drizzle-orm';

export function sharedCategoryDescendants(slug: string) {
  return sql`(
    with recursive descendants as (
      select id from catalog_categories where slug = ${slug}
      union all
      select child.id
      from catalog_categories child
      join descendants parent on child.parent_id = parent.id
    )
    select id from descendants
  )`;
}
