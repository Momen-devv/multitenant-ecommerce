import { Inject, Injectable } from '@nestjs/common';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { and, asc, desc, eq, gte, lt, lte, ne, sql } from 'drizzle-orm';
import { DATABASE } from '@/common/constants/injection-tokens.constants';
import {
  InventoryPolicy,
  ProductStatus,
  ProductVariantStatus,
} from '@/common/enums';
import * as schema from '@/infrastructure/database/schema/schema';
import type { IAssistantRepository } from '../interfaces/repos/assistant-repository.interface';
import {
  assistantResultLimit,
  lowStockThreshold,
} from '../commands/assistant-command-catalog';

@Injectable()
export class AssistantRepository implements IAssistantRepository {
  constructor(
    @Inject(DATABASE)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  findTodayOrders(storeId: string, timeZone: string) {
    const { orders } = schema;
    const midnight = sql`date_trunc('day', now() AT TIME ZONE ${timeZone})`;
    return this.db
      .select({ id: orders.id, status: orders.status })
      .from(orders)
      .where(
        and(
          eq(orders.storeId, storeId),
          gte(orders.createdAt, sql`${midnight} AT TIME ZONE ${timeZone}`),
          lt(
            orders.createdAt,
            sql`(${midnight} + interval '1 day') AT TIME ZONE ${timeZone}`,
          ),
        ),
      )
      .orderBy(desc(orders.createdAt), desc(orders.id))
      .limit(assistantResultLimit + 1);
  }

  findLowStock(storeId: string) {
    const { products, productVariants } = schema;
    const available = sql<number>`${productVariants.onHand} - ${productVariants.reserved}`;
    return this.db
      .select({
        productId: products.id,
        name: products.name,
        sku: productVariants.sku,
        available,
      })
      .from(productVariants)
      .innerJoin(
        products,
        and(
          eq(products.id, productVariants.productId),
          eq(products.storeId, productVariants.storeId),
        ),
      )
      .where(
        and(
          eq(productVariants.storeId, storeId),
          eq(productVariants.inventoryPolicy, InventoryPolicy.TRACKED),
          eq(productVariants.status, ProductVariantStatus.ACTIVE),
          ne(products.status, ProductStatus.ARCHIVED),
          lte(available, lowStockThreshold),
        ),
      )
      .orderBy(asc(available), asc(products.name), asc(productVariants.id))
      .limit(assistantResultLimit + 1);
  }

  async findUserIdByEmail(email: string): Promise<string | undefined> {
    const [user] = await this.db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, email.toLowerCase()))
      .limit(1);

    return user?.id;
  }

  async findMemberIdByEmail(
    organizationId: string,
    email: string,
  ): Promise<string | undefined> {
    const [member] = await this.db
      .select({ id: schema.member.id })
      .from(schema.member)
      .innerJoin(schema.user, eq(schema.member.userId, schema.user.id))
      .where(
        and(
          eq(schema.member.organizationId, organizationId),
          eq(schema.user.email, email.toLowerCase()),
        ),
      )
      .limit(1);

    return member?.id;
  }

  async findInvitationIdByEmail(
    organizationId: string,
    email: string,
  ): Promise<string | undefined> {
    const [invitation] = await this.db
      .select({ id: schema.invitation.id })
      .from(schema.invitation)
      .where(
        and(
          eq(schema.invitation.organizationId, organizationId),
          eq(schema.invitation.email, email.toLowerCase()),
          eq(schema.invitation.status, 'pending'),
        ),
      )
      .limit(1);

    return invitation?.id;
  }
}
