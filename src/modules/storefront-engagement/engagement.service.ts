import {
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import { CodedHttpError } from '@/common/errors';
import {
  productFavorites,
  user,
} from '@/infrastructure/database/schema/schema';
import type * as schema from '@/infrastructure/database/schema/schema';
import type { FavoriteDto, FavoriteProductDto } from './engagement.dto';

const favoriteLimit = 20;
const publicProduct = sql`p.status = 'published' and s.status = 'active' and exists (
  select 1 from product_variants v
  where v.store_id = p.store_id and v.product_id = p.id and v.status = 'active'
)`;
const productSummary = sql`jsonb_build_object(
  'name', p.name, 'slug', p.slug, 'storeName', s.name, 'storeSlug', s.slug,
  'imageUrl', (
    select i.public_url from product_images i
    where i.store_id = p.store_id and i.product_id = p.id
    order by i.position limit 1
  )
)`;

@Injectable()
export class EngagementService {
  constructor(
    @Inject(DATABASE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async list(userId: string) {
    const { rows } = await this.db.execute<
      FavoriteDto & Record<string, unknown>
    >(
      sql`select f.product_id as "productId",
        case when ${publicProduct} then ${productSummary} end as product
      from product_favorites f join products p on p.id = f.product_id
      join store s on s.id = p.store_id
      where f.user_id = ${userId}
      order by f.created_at desc, f.product_id`,
    );
    return { items: rows, limit: favoriteLimit };
  }

  async add(userId: string, productId: string): Promise<FavoriteDto> {
    return this.db.transaction(
      async (tx) => {
        // The account row serializes mutations across all stores for this user.
        const [account] = await tx
          .select({ id: user.id })
          .from(user)
          .where(eq(user.id, userId))
          .for('no key update');
        if (!account) {
          throw new CodedHttpError(
            HttpStatus.UNAUTHORIZED,
            'ACCOUNT_UNAVAILABLE',
            'This account is not available.',
          );
        }
        const {
          rows: [entry],
        } = await tx.execute<{
          product: FavoriteProductDto | null;
          saved: boolean;
          count: number;
        }>(sql`
        select (
          select ${productSummary} from products p join store s on s.id = p.store_id
          where p.id = ${productId} and ${publicProduct}
        ) as product, exists (
          select 1 from product_favorites where user_id = ${userId} and product_id = ${productId}
        ) as saved, (
          select count(*)::int from product_favorites where user_id = ${userId}
        ) as count
      `);
        if (entry.saved) return { productId, product: entry.product };
        if (!entry.product)
          throw new NotFoundException('Published Product not found.');
        if (entry.count >= favoriteLimit) {
          throw new CodedHttpError(
            HttpStatus.CONFLICT,
            'FAVORITES_LIMIT_REACHED',
            `You can save up to ${favoriteLimit} products. Remove a favorite to add another.`,
          );
        }
        await tx.insert(productFavorites).values({ userId, productId });
        return { productId, product: entry.product };
      },
      { isolationLevel: 'read committed' },
    );
  }

  async remove(userId: string, productId: string) {
    await this.db.transaction(async (tx) => {
      await tx
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .for('no key update');
      await tx
        .delete(productFavorites)
        .where(
          and(
            eq(productFavorites.userId, userId),
            eq(productFavorites.productId, productId),
          ),
        );
    });
  }

  async recordView(userId: string, storeSlug: string, productId?: string) {
    const target = productId
      ? sql`join products p on p.store_id = s.id and p.id = ${productId} and ${publicProduct}`
      : sql``;
    const conflict = productId
      ? sql`(store_id, product_id, user_id, day) where product_id is not null`
      : sql`(store_id, user_id, day) where product_id is null`;
    await this.db.execute(sql`
      insert into storefront_views (store_id, product_id, user_id, day, first_viewed_at, last_viewed_at)
      select s.id, ${productId ?? null}::uuid, u.id,
        (statement_timestamp() at time zone 'UTC')::date, statement_timestamp(), statement_timestamp()
      from store s ${target} cross join "user" u
      where s.slug = ${storeSlug} and s.status = 'active'
        and u.id = ${userId} and u.id <> s.owner_id
        and not exists (
          select 1 from member m where m.organization_id = s.organization_id and m.user_id = u.id
        )
      on conflict ${conflict} do update set
        first_viewed_at = least(storefront_views.first_viewed_at, excluded.first_viewed_at),
        last_viewed_at = greatest(storefront_views.last_viewed_at, excluded.last_viewed_at)
    `);
  }
}
