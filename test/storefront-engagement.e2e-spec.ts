import { randomUUID } from 'node:crypto';
import { eq, inArray } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { CodedHttpError } from '@/common/errors';
import * as schema from '@/infrastructure/database/schema/schema';
import { AnalysisQueryDto } from '@/modules/analysis/dto/analysis.dto';
import { ReportQuery } from '@/modules/analysis/queries/report-query';
import { storefrontReport } from '@/modules/analysis/queries/storefront-report';
import { EngagementService } from '@/modules/storefront-engagement/engagement.service';

const databaseUrl = process.env.COMMERCE_TEST_DATABASE_URL;
const postgres = databaseUrl ? describe : describe.skip;

postgres('Storefront engagement in PostgreSQL', () => {
  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });
  const engagement = new EngagementService(db);
  const [shopper, visitor, owner, otherOwner, staff] = Array.from(
    { length: 5 },
    () => randomUUID(),
  );
  const people = [shopper, visitor, owner, otherOwner, staff];
  const stores = [randomUUID(), randomUUID()];
  const products = Array.from({ length: 24 }, () => randomUUID());

  beforeAll(async () => {
    const now = new Date();
    await db.transaction(async (tx) => {
      await tx
        .insert(schema.user)
        .values(
          people.map((id) => ({ id, email: `${id}@example.com`, name: id })),
        );
      await tx
        .insert(schema.organization)
        .values(
          stores.map((id) => ({ id, slug: id, name: id, createdAt: now })),
        );
      await tx.insert(schema.store).values(
        stores.map((id, index) => ({
          id,
          organizationId: id,
          ownerId: index === 0 ? owner : otherOwner,
          slug: id,
          name: id,
        })),
      );
      await tx.insert(schema.member).values({
        id: randomUUID(),
        organizationId: stores[0],
        userId: staff,
        role: 'manager',
        createdAt: now,
      });
      const catalog = products.map((id, index) => ({
        id,
        storeId: stores[index % stores.length],
        slug: id,
        name: id,
        status: 'published' as const,
        publishedAt: now,
      }));
      await tx.insert(schema.products).values(catalog);
      await tx.insert(schema.productVariants).values(
        catalog.map(({ id, storeId }) => ({
          storeId,
          productId: id,
          sku: id,
          barcode: id,
          title: 'Default',
          price: 100,
        })),
      );
    });
  });

  afterAll(async () => {
    try {
      await db.transaction(async (tx) => {
        await tx
          .delete(schema.productVariants)
          .where(inArray(schema.productVariants.productId, products));
        await tx
          .delete(schema.products)
          .where(inArray(schema.products.id, products));
        await tx.delete(schema.store).where(inArray(schema.store.id, stores));
        await tx
          .delete(schema.organization)
          .where(inArray(schema.organization.id, stores));
        await tx.delete(schema.user).where(inArray(schema.user.id, people));
      });
    } finally {
      await pool.end();
    }
  });

  it('enforces one 20-product limit across stores under concurrent saves', async () => {
    const candidates = products.slice(0, 22);
    const attempts = await Promise.allSettled(
      candidates.map((id) => engagement.add(shopper, id)),
    );
    expect(
      attempts.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(20);
    for (const result of attempts) {
      if (result.status === 'rejected') {
        const error: unknown = result.reason;
        expect(error).toBeInstanceOf(CodedHttpError);
        expect((error as CodedHttpError).getResponse()).toMatchObject({
          code: 'FAVORITES_LIMIT_REACHED',
        });
      }
    }
    const { items } = await engagement.list(shopper);
    const saved = items[0].productId;
    const unsaved = candidates.find(
      (id) => !items.some((item) => item.productId === id),
    )!;
    await expect(engagement.add(shopper, saved)).resolves.toMatchObject({
      productId: saved,
    });
    await expect(engagement.list(visitor)).resolves.toEqual({
      items: [],
      limit: 20,
    });

    await db
      .update(schema.products)
      .set({ status: 'archived', archivedAt: new Date() })
      .where(eq(schema.products.id, saved));
    await expect(engagement.list(shopper)).resolves.toMatchObject({
      items: expect.arrayContaining([{ productId: saved, product: null }]),
    });
    await expect(engagement.add(visitor, saved)).rejects.toHaveProperty(
      'status',
      404,
    );
    await engagement.remove(shopper, saved);
    await expect(engagement.add(shopper, unsaved)).resolves.toMatchObject({
      productId: unsaved,
    });
    expect((await engagement.list(shopper)).items).toHaveLength(20);
  });

  it('counts each visitor once, excludes staff and scopes product rankings to the store', async () => {
    const [firstStore, otherStore] = stores;
    const product = products[22];
    const otherProduct = products[23];
    const rankingUsers = [staff, visitor];
    await Promise.all(rankingUsers.map((id) => engagement.add(id, product)));
    await engagement.add(visitor, otherProduct);

    await Promise.all([
      engagement.recordView(shopper, firstStore),
      engagement.recordView(shopper, firstStore, product),
      engagement.recordView(shopper, firstStore, product),
      engagement.recordView(visitor, firstStore, product),
      engagement.recordView(otherOwner, firstStore),
      engagement.recordView(visitor, otherStore, otherProduct),
      engagement.recordView(owner, firstStore, product),
      engagement.recordView(staff, firstStore, product),
      engagement.recordView(otherOwner, firstStore, otherProduct),
    ]);
    await db
      .update(schema.storefrontViews)
      .set({
        day: '2000-01-01',
        firstViewedAt: new Date('2000-01-01T00:00:00Z'),
        lastViewedAt: new Date('2000-01-01T00:00:00Z'),
      })
      .where(inArray(schema.storefrontViews.userId, [otherOwner]));

    const rows = await db
      .select()
      .from(schema.storefrontViews)
      .where(eq(schema.storefrontViews.storeId, firstStore));
    expect(rows).toHaveLength(4);
    const report = await db.transaction(async (tx) => {
      const query = await ReportQuery.create(
        tx,
        new AnalysisQueryDto(),
        new Date(Date.now() + 1000),
      );
      return storefrontReport(query, firstStore);
    });
    expect(report.metrics.map(({ value }) => value)).toEqual([2, 2]);
    expect(
      report.tables.find(({ id }) => id === 'top-viewed-products')?.rows,
    ).toEqual([
      { id: product, label: product, target: 'product', cells: ['2'] },
    ]);
    const top = report.tables.find(({ id }) => id === 'top-favorites')?.rows;
    expect(top?.[0]).toMatchObject({ id: product, cells: ['2'] });
    expect(top?.some(({ id }) => id === otherProduct)).toBe(false);
  });
});
