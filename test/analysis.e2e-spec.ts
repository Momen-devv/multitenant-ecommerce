import { randomUUID } from 'node:crypto';
import { sql, TransactionRollbackError } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import {
  BillingInterval,
  InventoryPolicy,
  ProductStatus,
  SubscriptionStatus,
} from '@/common/enums';
import * as schema from '@/infrastructure/database/schema/schema';
import { AnalysisQueryDto } from '@/modules/analysis/dto/analysis.dto';
import { ownerReport } from '@/modules/analysis/queries/owner-reports';
import {
  platformOverview,
  platformSubscriptions,
  storesAndUsers,
} from '@/modules/analysis/queries/platform-reports';
import {
  ReportQuery,
  type AnalysisTransaction,
} from '@/modules/analysis/queries/report-query';

const databaseUrl = process.env.COMMERCE_TEST_DATABASE_URL;
const postgres = databaseUrl ? describe : describe.skip;
const instant = new Date('2026-11-02T17:00:00Z');

postgres('Analysis reports in PostgreSQL', () => {
  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });

  afterAll(() => pool.end());

  async function withFixtures(run: (tx: AnalysisTransaction) => Promise<void>) {
    try {
      await db.transaction(async (tx) => {
        await run(tx);
        tx.rollback();
      });
    } catch (error) {
      if (!(error instanceof TransactionRollbackError)) throw error;
    }
  }

  async function store(tx: AnalysisTransaction, createdAt: Date) {
    const id = randomUUID();
    await tx.insert(schema.user).values({
      id,
      email: `${id}@example.com`,
      name: 'Analysis owner',
      createdAt,
    });
    await tx
      .insert(schema.organization)
      .values({ id, slug: id, name: 'Analysis store', createdAt });
    const [result] = await tx
      .insert(schema.store)
      .values({
        ownerId: id,
        organizationId: id,
        name: id,
        slug: id,
        createdAt,
      })
      .returning({ id: schema.store.id });
    return result.id;
  }

  async function order(
    tx: AnalysisTransaction,
    storeId: string,
    data: Partial<typeof schema.orders.$inferInsert>,
    environment?: 'sandbox' | 'live',
  ) {
    const paymentMethod = data.paymentMethod ?? 'cash_on_delivery';
    const shippingAddress = {
      recipientName: 'Test customer',
      recipientPhone: '0000000000',
      addressLine1: 'Test address',
      addressLine2: null,
      city: 'Test',
      region: null,
      postalCode: null,
      countryCode: 'US',
    };
    const [attempt] = await tx
      .insert(schema.checkoutAttempts)
      .values({
        storeId,
        quoteReferenceId: randomUUID(),
        paymentMethod,
        paymentEnvironment: environment,
        status: 'succeeded',
        idempotencyKey: randomUUID(),
        requestHash: randomUUID(),
        snapshot: {
          cartId: randomUUID(),
          cartVersion: 1,
          items: [],
          subtotal: 1000,
          shippingFee: 0,
          total: 1000,
          currency: 'usd',
          accountContact: {
            email: 'test@example.com',
            phoneNumber: '0000000000',
          },
          paymentMethod,
          shippingAddress,
          shippingPolicy: null,
        },
      })
      .returning({ id: schema.checkoutAttempts.id });
    const [placed] = await tx
      .insert(schema.orders)
      .values({
        attemptId: attempt.id,
        storeId,
        shippingAddress,
        accountEmail: 'test@example.com',
        accountPhone: '0000000000',
        paymentMethod,
        paymentStatus: 'unpaid',
        subtotal: 1000,
        shippingFee: 0,
        total: 1000,
        createdAt: new Date('2026-11-01T06:30:00Z'),
        ...data,
      })
      .returning({ id: schema.orders.id });
    return placed.id;
  }

  it('reconciles the owner paid cohort, order statuses, stock and calendar boundaries', async () => {
    await withFixtures(async (tx) => {
      const storeId = await store(tx, new Date('2026-10-15T01:00:00Z'));
      const other = await store(tx, new Date('2026-11-01T01:00:00Z'));
      const refunded = await order(
        tx,
        storeId,
        {
          paymentMethod: 'online',
          paymentStatus: 'refund_pending',
          refundedAmount: 200,
          paymentReviewRequired: true,
        },
        'live',
      );
      await order(tx, storeId, {
        status: 'delivered',
        paymentStatus: 'paid',
        deliveredAt: new Date('2026-11-01T05:30:00Z'),
        createdAt: new Date('2026-10-20T09:00:00Z'),
        currency: 'egp',
      });
      const returned = await order(tx, storeId, { status: 'returned' });
      await order(
        tx,
        storeId,
        { paymentMethod: 'online', paymentStatus: 'paid' },
        'sandbox',
      );
      await order(tx, other, {
        status: 'delivered',
        paymentStatus: 'paid',
        deliveredAt: new Date('2026-11-01T06:30:00Z'),
      });
      const [product] = await tx
        .insert(schema.products)
        .values({
          storeId,
          name: 'Analysis fixture',
          slug: randomUUID(),
          status: ProductStatus.PUBLISHED,
          publishedAt: new Date('2026-11-01T04:00:00Z'),
        })
        .returning();
      const [variant] = await tx
        .insert(schema.productVariants)
        .values({
          storeId,
          productId: product.id,
          title: 'Default',
          sku: randomUUID(),
          barcode: randomUUID(),
          price: 500,
          onHand: 3,
          reserved: 3,
        })
        .returning();
      await tx.insert(schema.orderItems).values({
        orderId: refunded,
        storeId,
        productId: product.id,
        variantId: variant.id,
        name: product.name,
        variantTitle: variant.title,
        sku: variant.sku,
        quantity: 2,
        unitPrice: 500,
        lineTotal: 1000,
        inventoryPolicy: InventoryPolicy.TRACKED,
      });

      const query = await ReportQuery.create(
        tx,
        { ...new AnalysisQueryDto(), days: 7, zone: 'America/New_York' },
        instant,
      );
      expect(query.period).toMatchObject({
        start: '2026-10-27T04:00:00.000Z',
        end: '2026-11-03T05:00:00.000Z',
      });
      expect(query.previous).toEqual({
        start: '2026-10-20T04:00:00.000Z',
        end: '2026-10-26T16:00:00.000Z',
      });
      const sales = await ownerReport(
        query,
        'sales-orders',
        storeId,
        'usd',
        'live',
      );
      expect(sales.currencies).toEqual(['egp', 'usd']);
      expect(sales.metrics).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ label: 'Orders placed', value: 2 }),
          expect.objectContaining({
            label: 'Unpaid cash-on-delivery orders',
            value: 1,
          }),
          expect.objectContaining({
            label: 'Recorded sales',
            currency: 'usd',
            value: 1000,
          }),
          expect.objectContaining({
            label: 'Recorded sales',
            currency: 'egp',
            value: 1000,
          }),
          expect.objectContaining({
            label: 'Refunds on orders paid in this period',
            currency: 'usd',
            value: 200,
          }),
          expect.objectContaining({
            label: 'Sales after recorded refunds',
            currency: 'usd',
            value: 800,
          }),
        ]),
      );
      expect(
        sales.tables
          .find(({ id }) => id === 'placed-orders')
          ?.rows.map(({ id }) => id),
      ).toEqual(expect.arrayContaining([returned, refunded]));
      expect(
        sales.tables
          .find(({ id }) => id === 'payment-review')
          ?.rows.map(({ id }) => id),
      ).toEqual([refunded]);
      const [trend] = sales.charts;
      expect(trend.points.find(({ label }) => label === '2026-11-01')).toEqual(
        expect.objectContaining({
          start: '2026-11-01T04:00:00.000Z',
          end: '2026-11-02T05:00:00.000Z',
          value: 1000,
        }),
      );
      expect(trend.points.at(-1)?.partial).toBe(true);
      expect(
        sales.charts
          .find(({ title }) => title === 'Order volume')
          ?.points.reduce((sum, point) => sum + point.value, 0),
      ).toBe(2);

      const chartQuery = await ReportQuery.create(
        tx,
        {
          ...query.options,
          chartCurrency: 'egp',
          table: 'placed-orders',
          segment: 'shipped',
        },
        instant,
      );
      const chartSelection = await ownerReport(
        chartQuery,
        'sales-orders',
        storeId,
        'usd',
        'live',
      );
      expect(chartSelection.chartCurrencies).toEqual(['egp', 'usd']);
      expect(chartSelection.charts[0].currency).toBe('egp');
      expect(
        chartSelection.tables.find(({ id }) => id === 'placed-orders'),
      ).toMatchObject({ segment: 'shipped', total: 0, rows: [] });
      expect(
        chartSelection.metrics.filter(
          ({ label }) => label === 'Recorded sales',
        ),
      ).toHaveLength(2);

      const codOnly = await ownerReport(
        query,
        'sales-orders',
        storeId,
        'usd',
        undefined,
      );
      expect(codOnly.coverageNotice).toMatch(/cash on delivery only/i);
      expect(codOnly.currencies).toEqual(['egp', 'usd']);
      expect(codOnly.chartCurrencies).toEqual(['egp']);
      expect(codOnly.charts[0].currency).toBe('egp');
      expect(
        codOnly.charts[0].points.reduce((sum, point) => sum + point.value, 0),
      ).toBe(1000);
      expect(
        codOnly.metrics.find(({ label }) => label === 'Orders placed')?.value,
      ).toBe(1);
      const onlineQuery = await ReportQuery.create(
        tx,
        { ...query.options, method: 'online' },
        instant,
      );
      expect(
        await ownerReport(
          onlineQuery,
          'sales-orders',
          storeId,
          'usd',
          undefined,
        ),
      ).toMatchObject({
        coverageNotice: expect.any(String),
        metrics: [],
        charts: [],
        tables: [],
      });

      const products = await ownerReport(
        query,
        'products-inventory',
        storeId,
        'usd',
        'live',
      );
      expect(products.charts[0].points).toEqual([
        { label: product.name, value: 2 },
      ]);
      expect(
        products.charts.find(({ table }) => table === 'stock')?.points,
      ).toContainEqual({ label: 'Out of stock', value: 1, segment: 'out' });
      expect(products.tables[0].rows[0]).toMatchObject({
        productId: product.id,
        cells: ['Default', '0', '3'],
      });
      const overview = await ownerReport(
        query,
        'overview',
        other,
        'usd',
        'live',
      );
      expect(
        overview.metrics.find(({ label }) => label === 'Recorded sales')?.value,
      ).toBe(1000);
      expect(
        overview.charts.find(({ table }) => table === 'stock')?.points,
      ).toContainEqual({ label: 'Out of stock', value: 0, segment: 'out' });
    });
  });

  it('distinguishes activation cohorts and links overdue billing to the matching subscription', async () => {
    await withFixtures(async (tx) => {
      await tx.execute(sql`set local time zone 'UTC'`);
      const origin = new Date('2026-10-15T12:00:00Z');
      const onTime = await store(tx, origin);
      const late = await store(tx, origin);
      const missed = await store(tx, origin);
      const newStore = await store(tx, new Date('2026-11-01T12:00:00Z'));
      await order(tx, onTime, {
        createdAt: new Date('2026-10-29T12:00:00Z'),
      });
      await order(tx, late, {
        createdAt: new Date('2026-10-29T12:00:00.001Z'),
      });
      await order(tx, newStore, {
        createdAt: new Date('2026-11-02T12:00:00Z'),
      });
      const [plan] = await tx
        .insert(schema.plans)
        .values({ name: 'Analysis plan fixture', code: randomUUID() })
        .returning();
      const [price] = await tx
        .insert(schema.planPrices)
        .values({
          planId: plan.id,
          amount: 900,
          interval: BillingInterval.MONTH,
        })
        .returning();
      const [subscription] = await tx
        .insert(schema.subscriptions)
        .values({
          storeId: missed,
          planPriceId: price.id,
          stripeSubscriptionId: randomUUID(),
          status: SubscriptionStatus.PAST_DUE,
          cancelAtPeriodEnd: true,
        })
        .returning();
      const query = await ReportQuery.create(
        tx,
        new AnalysisQueryDto(),
        instant,
      );
      const activation = (await storesAndUsers(query, 'live')).tables.find(
        ({ id }) => id === 'activation',
      )!;
      for (const [id, cohort] of [
        [onTime, 'On time'],
        [late, 'Activated late'],
        [missed, 'Missed and still waiting'],
        [newStore, 'Still in the 14-day window'],
      ]) {
        expect(activation.rows.find((row) => row.id === id)?.cells.at(-1)).toBe(
          cohort,
        );
      }
      const overview = await platformOverview(query, 'live');
      expect(overview.charts).toHaveLength(4);
      expect(
        overview.charts
          .find(({ title }) => title === 'Subscriptions by status')
          ?.points.find(({ segment }) => segment === 'past_due')?.value,
      ).toBe(
        overview.metrics.find(({ label }) => label === 'Past-due subscriptions')
          ?.value,
      );
      expect(
        overview.tables
          .find(({ id }) => id === 'onboarding')
          ?.rows.find(({ id }) => id === missed)?.cells[1],
      ).toContain('No first order after 14 days');
      expect(
        overview.tables
          .find(({ id }) => id === 'onboarding')
          ?.rows.some(({ id }) => id === newStore),
      ).toBe(false);

      const statusQuery = await ReportQuery.create(
        tx,
        { ...query.options, table: 'store-status', segment: 'owner_closed' },
        instant,
      );
      const limitedOverview = await platformOverview(query, undefined);
      expect(
        limitedOverview.tables
          .find(({ id }) => id === 'onboarding')
          ?.rows.find(({ id }) => id === missed)?.cells[1],
      ).toBe('No currently published product after 7 days');
      const limitedStores = await storesAndUsers(statusQuery, undefined);
      expect(
        limitedStores.metrics.find(
          ({ label }) => label === '14-day activation rate',
        ),
      ).toMatchObject({ value: null });
      expect(
        limitedStores.tables.find(({ id }) => id === 'activation'),
      ).toBeUndefined();
      expect(
        limitedStores.tables.find(({ id }) => id === 'store-status'),
      ).toMatchObject({ segment: 'owner_closed', total: 0, rows: [] });

      const subscriptions = await platformSubscriptions(query);
      const billing = subscriptions.tables.find(({ id }) => id === 'billing')!;
      expect(
        billing.rows.find(({ id }) => id === subscription.id),
      ).toMatchObject({
        storeId: missed,
        target: 'subscription',
        cells: expect.arrayContaining(['Unavailable', 'Scheduled']),
      });
      expect(
        subscriptions.tables.find(({ id }) => id === 'subscription-breakdown'),
      ).toMatchObject({
        total: 1,
        rows: [
          {
            label: expect.stringContaining(plan.name),
            cells: ['Month', 'Past due', '1'],
          },
        ],
      });
    });
  });

  it('paginates subscription groups beyond the chart limit', async () => {
    await withFixtures(async (tx) => {
      const groups = await tx
        .insert(schema.plans)
        .values(
          Array.from({ length: 16 }, (_, index) => ({
            name: `Breakdown plan ${String(index).padStart(2, '0')}`,
            code: randomUUID(),
          })),
        )
        .returning();
      for (const plan of groups) {
        const storeId = await store(tx, instant);
        const [price] = await tx
          .insert(schema.planPrices)
          .values({
            planId: plan.id,
            amount: 900,
            interval: BillingInterval.MONTH,
          })
          .returning();
        await tx.insert(schema.subscriptions).values({
          storeId,
          planPriceId: price.id,
          stripeSubscriptionId: randomUUID(),
          status: SubscriptionStatus.ACTIVE,
        });
      }
      const query = await ReportQuery.create(
        tx,
        { ...new AnalysisQueryDto(), table: 'subscription-breakdown', page: 2 },
        instant,
      );
      const report = await platformSubscriptions(query);
      expect(
        report.charts.find((chart) => chart.table === 'subscription-breakdown')
          ?.points,
      ).toHaveLength(15);
      expect(
        report.tables.find(({ id }) => id === 'subscription-breakdown'),
      ).toMatchObject({
        total: 16,
        page: 2,
        rows: [{ label: expect.stringContaining('Breakdown plan 15') }],
      });
    });
  });
});
