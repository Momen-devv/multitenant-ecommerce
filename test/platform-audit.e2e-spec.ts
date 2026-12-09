import { randomUUID } from 'node:crypto';
import { eq, TransactionRollbackError } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { StoreStatus } from '@/common/enums';
import * as schema from '@/infrastructure/database/schema/schema';
import type { LoggerService } from '@/infrastructure/logger/logger.service';
import { PlatformAuditService } from '@/modules/audit/services/platform-audit.service';

const databaseUrl = process.env.COMMERCE_TEST_DATABASE_URL;
const postgres = databaseUrl ? describe : describe.skip;
type Transaction = Parameters<
  Parameters<NodePgDatabase<typeof schema>['transaction']>[0]
>[0];

postgres('Platform audit in PostgreSQL', () => {
  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });
  const logger = { error: jest.fn() } as unknown as LoggerService;

  afterAll(() => pool.end());

  async function withTransaction(
    run: (tx: Transaction, audit: PlatformAuditService) => Promise<void>,
  ) {
    try {
      await db.transaction(async (tx) => {
        await run(tx, new PlatformAuditService(tx, logger));
        tx.rollback();
      });
    } catch (error) {
      if (!(error instanceof TransactionRollbackError)) throw error;
    }
  }

  it('persists an attempt before invoking auth and records its outcome', async () => {
    await withTransaction(async (tx, audit) => {
      const actorId = randomUUID();
      const targetUserId = randomUUID();
      const action = 'platform_user.created';
      const reason = 'Audit fixture ' + randomUUID();
      const entry = { actorId, reason, action } as const;
      const read = () =>
        tx
          .select()
          .from(schema.platformUserAudit)
          .where(eq(schema.platformUserAudit.reason, reason));

      await expect(
        audit.recordUserAction(
          entry,
          async () => {
            expect(await read()).toMatchObject([
              { outcome: 'pending', actorId, targetUserId: null },
            ]);
            return targetUserId;
          },
          (userId) => ({ targetUserId: userId }),
        ),
      ).resolves.toBe(targetUserId);

      const operationError = new Error('Auth failed');
      await expect(
        audit.recordUserAction(entry, () => Promise.reject(operationError)),
      ).rejects.toBe(operationError);
      expect(await read()).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ outcome: 'completed', targetUserId }),
          expect.objectContaining({
            outcome: 'unconfirmed',
            targetUserId: null,
          }),
        ]),
      );
    });
  });

  it('combines existing store records with user actions and pages events sharing a timestamp', async () => {
    await withTransaction(async (tx, audit) => {
      const owner = randomUUID();
      const createdAt = new Date('2098-10-02T00:00:00.000Z');
      await tx.insert(schema.user).values({
        id: owner,
        name: 'Audit owner',
        email: `${owner}@example.com`,
      });
      await tx.insert(schema.organization).values({
        id: owner,
        slug: owner,
        name: 'Audit organization',
        createdAt,
      });
      const [store] = await tx
        .insert(schema.store)
        .values({
          ownerId: owner,
          organizationId: owner,
          name: 'Audit store',
          slug: owner,
        })
        .returning();
      await tx.insert(schema.storeLifecycleAudit).values({
        storeId: store.id,
        actorId: owner,
        actorAuthority: 'store_owner',
        previousStatus: StoreStatus.ACTIVE,
        newStatus: StoreStatus.OWNER_CLOSED,
        reason: 'Owner audit history fixture',
        createdAt,
      });
      await tx.insert(schema.platformUserAudit).values(
        Array.from({ length: 26 }, () => ({
          actorId: owner,
          targetUserId: owner,
          action: 'platform_user.updated' as const,
          outcome: 'completed' as const,
          reason: 'User audit history fixture',
          createdAt,
        })),
      );

      const date = { from: '2098-10-02', to: '2098-10-02' };
      const firstPage = await audit.list(date);
      const lastPage = await audit.list({
        ...date,
        before: firstPage.nextCursor ?? undefined,
      });
      const events = [...firstPage.items, ...lastPage.items];
      expect(firstPage.items).toHaveLength(25);
      expect(lastPage.items).toHaveLength(2);
      expect(lastPage.nextCursor).toBeNull();
      expect(new Set(events.map(({ id }) => id)).size).toBe(27);

      const storePage = await audit.list({ storeId: store.id });
      expect(storePage.items).toMatchObject([
        {
          action: 'store.closed',
          targetName: 'Audit store',
          actorName: 'Audit owner',
          previousStatus: StoreStatus.ACTIVE,
          newStatus: StoreStatus.OWNER_CLOSED,
        },
      ]);
      expect(
        (await audit.list({ ...date, action: 'store.closed' })).items,
      ).toEqual(storePage.items);
    });
  });
});
