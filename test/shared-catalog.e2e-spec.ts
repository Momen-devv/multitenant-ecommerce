import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import { VersioningType, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { eq, TransactionRollbackError } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import request from 'supertest';
import * as schema from '@/infrastructure/database/schema/schema';
import { PlatformCatalogController } from '@/modules/products/controllers/shared-catalog.controller';
import { SharedCatalogService } from '@/modules/products/services/shared-catalog.service';

jest.mock('@thallesp/nestjs-better-auth', () => ({
  AllowAnonymous: () => () => undefined,
  Roles: () => () => undefined,
}));

const databaseUrl = process.env.COMMERCE_TEST_DATABASE_URL;
const postgres = databaseUrl ? describe : describe.skip;
type Transaction = Parameters<
  Parameters<NodePgDatabase<typeof schema>['transaction']>[0]
>[0];

postgres('Platform catalog category deletion', () => {
  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });

  afterAll(() => pool.end());

  async function withCatalog(
    run: (tx: Transaction, server: Server) => Promise<void>,
  ) {
    try {
      await db.transaction(async (tx) => {
        const module = await Test.createTestingModule({
          controllers: [PlatformCatalogController],
          providers: [
            {
              provide: SharedCatalogService,
              useValue: new SharedCatalogService(tx),
            },
          ],
        }).compile();
        const app = module.createNestApplication<INestApplication<Server>>();
        app.setGlobalPrefix('api');
        app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
        await app.init();
        try {
          await run(tx, app.getHttpServer());
        } finally {
          await app.close();
        }
        tx.rollback();
      });
    } catch (error) {
      if (!(error instanceof TransactionRollbackError)) throw error;
    }
  }

  it('deletes an unused category and its option links', async () => {
    await withCatalog(async (tx, server) => {
      const id = randomUUID();
      const optionId = randomUUID();
      await tx
        .insert(schema.catalogCategories)
        .values({ id, slug: id, name: 'Test category' });
      await tx
        .insert(schema.catalogOptions)
        .values({ id: optionId, name: optionId });
      await tx
        .insert(schema.catalogCategoryOptions)
        .values({ categoryId: id, optionId });
      const route = `/api/v1/platform/catalog/categories/${id}`;

      await request(server).delete(route).expect(204);
      const removed = await tx
        .select()
        .from(schema.catalogCategories)
        .where(eq(schema.catalogCategories.id, id));
      const links = await tx
        .select()
        .from(schema.catalogCategoryOptions)
        .where(eq(schema.catalogCategoryOptions.categoryId, id));
      const [option] = await tx
        .select()
        .from(schema.catalogOptions)
        .where(eq(schema.catalogOptions.id, optionId));
      expect(removed).toHaveLength(0);
      expect(links).toHaveLength(0);
      expect(option.id).toBe(optionId);
      await request(server).delete(route).expect(404);
    });
  });

  it('keeps categories that still have subcategories or products', async () => {
    await withCatalog(async (tx, server) => {
      const parentId = randomUUID();
      const leafId = randomUUID();
      await tx.insert(schema.catalogCategories).values([
        { id: parentId, slug: parentId, name: 'Test parent' },
        { id: leafId, slug: leafId, name: 'Test leaf', parentId },
      ]);
      await tx.insert(schema.user).values({
        id: leafId,
        name: 'Catalog owner',
        email: `${leafId}@example.com`,
      });
      await tx.insert(schema.organization).values({
        id: leafId,
        slug: leafId,
        name: 'Catalog organization',
        createdAt: new Date(),
      });
      const [store] = await tx
        .insert(schema.store)
        .values({
          ownerId: leafId,
          organizationId: leafId,
          name: 'Catalog store',
          slug: leafId,
        })
        .returning();
      const [product] = await tx
        .insert(schema.products)
        .values({
          storeId: store.id,
          name: 'Catalog product',
          slug: leafId,
          catalogCategoryId: leafId,
        })
        .returning();
      const base = '/api/v1/platform/catalog/categories';

      await request(server).delete(`${base}/${parentId}`).expect(409);
      await request(server).delete(`${base}/${leafId}`).expect(409);
      const [assigned] = await tx
        .select()
        .from(schema.products)
        .where(eq(schema.products.id, product.id));
      expect(assigned.catalogCategoryId).toBe(leafId);
      const categories = await tx.select().from(schema.catalogCategories);
      expect(categories).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: parentId }),
          expect.objectContaining({ id: leafId, parentId }),
        ]),
      );
    });
  });
});
