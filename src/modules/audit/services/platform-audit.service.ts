import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import { generateUUIDv7 } from '@/common/utils';
import * as schema from '@/infrastructure/database/schema/schema';
import { LoggerService } from '@/infrastructure/logger/logger.service';
import type {
  PlatformAuditEventDto,
  PlatformAuditPageDto,
  PlatformAuditQueryDto,
} from '../dto/platform-audit.dto';

const { platformUserAudit, storeLifecycleAudit, store, user } = schema;
type UserAuditEntry = Pick<
  typeof platformUserAudit.$inferInsert,
  'action' | 'actorId' | 'targetUserId' | 'reason' | 'previousRole' | 'newRole'
>;
type AuditIdentities = Pick<UserAuditEntry, 'actorId' | 'targetUserId'>;
const pageSize = 25;

@Injectable()
export class PlatformAuditService {
  constructor(
    @Inject(DATABASE)
    private readonly db: Pick<
      NodePgDatabase<typeof schema>,
      'insert' | 'update' | 'execute'
    >,
    private readonly logger: LoggerService,
  ) {}

  async recordUserAction<T>(
    entry: UserAuditEntry,
    operation: () => Promise<T>,
    resolveIdentities?: (result: T) => AuditIdentities,
  ): Promise<T> {
    const id = generateUUIDv7();
    await this.db.insert(platformUserAudit).values({ ...entry, id });

    let result: T;
    try {
      result = await operation();
    } catch (error) {
      // An external operation may have applied changes before throwing.
      await this.finish(id, { outcome: 'unconfirmed' });
      throw error;
    }

    await this.finish(id, {
      ...resolveIdentities?.(result),
      outcome: 'completed',
    });
    return result;
  }

  private async finish(
    id: string,
    update: AuditIdentities & { outcome: 'completed' | 'unconfirmed' },
  ) {
    try {
      await this.db
        .update(platformUserAudit)
        .set(update)
        .where(eq(platformUserAudit.id, id));
    } catch (error) {
      // The pending row survives. Preserve the operation response, including auth cookies.
      this.logger.error(
        `Could not finalize audit event ${id}`,
        error,
        PlatformAuditService.name,
      );
    }
  }

  async list(query: PlatformAuditQueryDto): Promise<PlatformAuditPageDto> {
    const { from, to, action, storeId, before } = query;
    if (from && to && from > to) {
      throw new BadRequestException(
        'The start date must be on or before the end date',
      );
    }

    const storeEvents = sql`
      SELECT event.id, event.created_at, event.actor_id, event.reason,
             event.actor_authority::text AS actor_authority,
             event.store_id::text AS target_id, 'store' AS target_type,
             CASE event.new_status
               WHEN 'owner_closed' THEN 'store.closed'
               WHEN 'platform_suspended' THEN 'store.suspended'
               ELSE 'store.reactivated'
             END AS action,
             'completed' AS outcome,
             event.previous_status::text AS previous_status,
             event.new_status::text AS new_status,
             NULL::text AS previous_role, NULL::text AS new_role
      FROM ${storeLifecycleAudit} AS event
      ${storeId ? sql`WHERE event.store_id = ${storeId}::uuid` : sql``}
    `;
    const userEvents = sql`
      SELECT event.id, event.created_at, event.actor_id, event.reason,
             'platform_super_admin', event.target_user_id, 'user',
             event.action::text, event.outcome::text, NULL::text, NULL::text,
             event.previous_role, event.new_role
      FROM ${platformUserAudit} AS event
    `;
    const conditions = [
      from ? sql`event.created_at >= ${from}::date` : undefined,
      to ? sql`event.created_at < ${to}::date + interval '1 day'` : undefined,
      action ? sql`event.action = ${action}` : undefined,
      before
        ? sql`(event.created_at, event.id) < (COALESCE(
        (SELECT created_at FROM ${storeLifecycleAudit} WHERE id = ${before}::uuid),
        (SELECT created_at FROM ${platformUserAudit} WHERE id = ${before}::uuid)
      ), ${before}::uuid)`
        : undefined,
    ].filter((condition) => condition !== undefined);

    const { rows } = await this.db.execute<
      PlatformAuditEventDto & Record<string, unknown>
    >(sql`
      WITH events AS (
        ${storeEvents}
        ${storeId ? sql`` : sql`UNION ALL ${userEvents}`}
      ), page AS (
        SELECT * FROM events AS event
        ${conditions.length ? sql`WHERE ${sql.join(conditions, sql` AND `)}` : sql``}
        ORDER BY event.created_at DESC, event.id DESC
        LIMIT ${pageSize + 1}
      )
      SELECT page.id, page.action, page.reason, page.outcome,
             page.actor_id AS "actorId", actor.name AS "actorName",
             page.actor_authority AS "actorAuthority",
             page.target_id AS "targetId", page.target_type AS "targetType",
             COALESCE(target_store.name, target_user.name) AS "targetName",
             page.previous_status AS "previousStatus", page.new_status AS "newStatus",
             page.previous_role AS "previousRole", page.new_role AS "newRole",
             to_char(page.created_at, 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS "createdAt"
      FROM page
      LEFT JOIN ${user} AS actor ON page.actor_id = actor.id
      LEFT JOIN ${user} AS target_user ON page.target_type = 'user' AND page.target_id = target_user.id
      LEFT JOIN ${store} AS target_store ON target_store.id = CASE WHEN page.target_type = 'store' THEN page.target_id::uuid END
      ORDER BY page.created_at DESC, page.id DESC
    `);
    const items = rows.slice(0, pageSize);
    return {
      items,
      nextCursor: rows.length > pageSize ? items[pageSize - 1].id : null,
    };
  }
}
