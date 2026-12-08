import { randomUUID } from 'node:crypto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { eq } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import {
  BillingInterval,
  ProductStatus,
  SubscriptionStatus,
} from '@/common/enums';
import { stripeConfig } from '@/core/config';
import * as schema from '@/infrastructure/database/schema/schema';
import type {
  CheckoutSession,
  CreateCheckoutSessionInput,
  PaymentGateway,
} from '@/infrastructure/payments/payment-gateway.interface';
import { CheckoutRepository } from '@/modules/orders/repos/checkout.repository';
import { CouponsRepository } from '@/modules/orders/repos/coupons.repository';

jest.mock('@nestjs/event-emitter', () => ({
  EventEmitter2: jest.requireActual('eventemitter2').EventEmitter2,
}));
jest.mock('@/modules/notifications/domain/order-read-roles', () => ({
  orderReadRoles: ['owner', 'manager', 'support'],
}));

const databaseUrl = process.env.COMMERCE_TEST_DATABASE_URL;
const commerceSuite = databaseUrl ? describe : describe.skip;

commerceSuite(
  'Checkout with Store coupons (migrated PostgreSQL test database)',
  () => {
    const accountId = 'acct_coupon_test';
    let pool: Pool;
    let db: NodePgDatabase<typeof schema>;
    let coupons: CouponsRepository;
    let checkout: CheckoutRepository;
    let storeId: string;
    let otherStoreId: string;
    const sessions = new Map<string, CheckoutSession>();
    const createSession = jest.fn(
      (_accountId: string, input: CreateCheckoutSessionInput) => {
        const id = randomUUID();
        const session: CheckoutSession = {
          id,
          url: 'https://checkout.example.com',
          status: 'open',
          paymentStatus: 'unpaid',
          paymentIntentId: null,
          subscriptionId: null,
          expiresAt: input.expiresAt ?? null,
          metadata: input.metadata ?? {},
        };
        sessions.set(id, session);
        return Promise.resolve(session);
      },
    );
    const retrievePaymentIntent = jest.fn();

    beforeAll(async () => {
      pool = new Pool({ connectionString: databaseUrl });
      db = drizzle(pool, { schema });
      coupons = new CouponsRepository(db);
      const gateway = {
        createCheckoutSession: createSession,
        retrieveCheckoutSession: (_account: string, id: string) =>
          Promise.resolve(sessions.get(id)!),
        retrievePaymentIntent,
        retrieveConnectedAccount: () =>
          Promise.resolve({
            id: accountId,
            chargesEnabled: true,
            payoutsEnabled: true,
            cardPaymentsActive: true,
            detailsSubmitted: true,
            requirementsDue: [],
            disabledReason: null,
            deauthorized: false,
          }),
      } as Partial<PaymentGateway> as PaymentGateway;
      checkout = new CheckoutRepository(
        db,
        new EventEmitter2(),
        gateway,
        {
          ...stripeConfig(),
          connectSandboxMode: true,
          checkoutSuccessUrl: 'https://storefront.example.com/success',
          checkoutCancelUrl: 'https://storefront.example.com/cancel',
        },
        coupons,
      );
      storeId = await createStore();
      otherStoreId = await createStore();
      await db.insert(schema.storePaymentAccounts).values({
        storeId,
        environment: 'sandbox',
        accountId,
        creationStatus: 'created',
        frozenCreationRequest: {},
        creationProviderKey: randomUUID(),
      });
    });

    afterAll(async () => {
      await pool?.end();
    });

    async function createStore() {
      const id = randomUUID();
      await db
        .insert(schema.user)
        .values({ id, name: 'Owner', email: `${id}@example.com` });
      await db
        .insert(schema.organization)
        .values({ id, slug: id, name: 'Store', createdAt: new Date() });
      const [store] = await db
        .insert(schema.store)
        .values({ ownerId: id, organizationId: id, name: 'Store', slug: id })
        .returning();
      await db.insert(schema.storeCheckoutSettings).values({
        storeId: store.id,
        cashOnDeliveryEnabled: true,
        onlineEnabled: true,
        shippingFee: 199,
        deliveryCountries: ['US'],
      });
      const [plan] = await db
        .insert(schema.plans)
        .values({ code: id, name: 'Test' })
        .returning();
      const [price] = await db
        .insert(schema.planPrices)
        .values({
          planId: plan.id,
          amount: 999,
          interval: BillingInterval.MONTH,
        })
        .returning();
      await db.insert(schema.subscriptions).values({
        storeId: store.id,
        planPriceId: price.id,
        stripeSubscriptionId: id,
        status: SubscriptionStatus.ACTIVE,
      });
      return store.id;
    }

    async function shopper(targetStore: string) {
      const id = randomUUID();
      await db.insert(schema.user).values({
        id,
        name: 'Shopper',
        email: `${id}@example.com`,
        emailVerified: true,
        phoneNumber: id,
        phoneNumberVerified: true,
      });
      const [address] = await db
        .insert(schema.userAddresses)
        .values({
          userId: id,
          label: 'Home',
          recipientName: 'Shopper',
          recipientPhone: '+12025550101',
          addressLine1: '1 Main St',
          city: 'Boston',
          countryCode: 'US',
        })
        .returning();
      const [product] = await db
        .insert(schema.products)
        .values({
          storeId: targetStore,
          name: 'Coffee',
          slug: id,
          status: ProductStatus.PUBLISHED,
          publishedAt: new Date(),
        })
        .returning();
      const [variant] = await db
        .insert(schema.productVariants)
        .values({
          storeId: targetStore,
          productId: product.id,
          title: 'Whole bean',
          sku: id,
          barcode: id,
          price: 501,
          onHand: 10,
        })
        .returning();
      const [cart] = await db
        .insert(schema.carts)
        .values({ storeId: targetStore, userId: id, version: 1 })
        .returning();
      await db.insert(schema.cartItems).values({
        storeId: targetStore,
        cartId: cart.id,
        quantity: 3,
        variantId: variant.id,
      });
      return { id, targetStore, addressId: address.id, cartId: cart.id };
    }

    async function quote(
      buyer: Awaited<ReturnType<typeof shopper>>,
      couponCode?: string,
      paymentMethod: 'online' | 'cash_on_delivery' = 'cash_on_delivery',
    ) {
      const [cart] = await db
        .select()
        .from(schema.carts)
        .where(eq(schema.carts.id, buyer.cartId));
      return checkout.quote(buyer.id, buyer.targetStore, {
        addressId: buyer.addressId,
        version: cart.version,
        couponCode,
        paymentMethod,
      });
    }

    async function start(
      buyer: Awaited<ReturnType<typeof shopper>>,
      quoteId: string,
      key = randomUUID(),
    ) {
      return checkout.start(buyer.id, buyer.targetStore, { quoteId }, key);
    }

    const couponError = { response: { code: 'COUPON_UNAVAILABLE' } };

    it('isolates case-insensitive codes and deactivation by Store', async () => {
      const first = await coupons.create(storeId, {
        code: 'welcome',
        discountType: 'percentage',
        discountValue: 10,
      });
      await expect(
        coupons.create(storeId, {
          code: 'WELCOME',
          discountType: 'fixed',
          discountValue: 100,
        }),
      ).rejects.toMatchObject({
        response: { code: 'COUPON_CODE_EXISTS' },
      });
      await coupons.create(otherStoreId, {
        code: 'WELCOME',
        discountType: 'fixed',
        discountValue: 401,
      });
      await coupons.create(storeId, {
        code: 'EXCLUSIVE',
        discountType: 'fixed',
        discountValue: 20,
      });
      const [one, two] = await Promise.all([
        shopper(storeId),
        shopper(otherStoreId),
      ]);
      await expect(quote(one, 'welcome')).resolves.toMatchObject({
        discountAmount: 150,
        total: 1552,
      });
      await expect(quote(two, 'welcome')).resolves.toMatchObject({
        discountAmount: 401,
        total: 1301,
      });
      await expect(quote(two, 'EXCLUSIVE')).rejects.toMatchObject(couponError);
      await expect(
        coupons.deactivate(otherStoreId, first.id),
      ).rejects.toMatchObject({ response: { code: 'RESOURCE_NOT_FOUND' } });
      const reviewed = await quote(one, 'welcome');
      await coupons.deactivate(storeId, first.id);
      await expect(start(one, reviewed.id)).rejects.toMatchObject(couponError);
      await expect(quote(two, 'welcome')).resolves.toMatchObject({
        couponCode: 'WELCOME',
      });
      const regular = await quote(one);
      await expect(start(one, regular.id)).resolves.toMatchObject({
        order: { couponCode: null, discountAmount: 0, total: 1702 },
      });
    });

    it('checks minimum merchandise subtotal, expiry, and the supported payment minimum', async () => {
      const buyer = await shopper(storeId);
      await coupons.create(storeId, {
        code: 'MINIMUM',
        discountType: 'fixed',
        discountValue: 100,
        minimumSubtotal: 1600,
      });
      await expect(quote(buyer, 'MINIMUM')).rejects.toMatchObject(couponError);
      const expired = await coupons.create(storeId, {
        code: 'EXPIRED',
        discountType: 'fixed',
        discountValue: 100,
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
      });
      await db
        .update(schema.storeCoupons)
        .set({ expiresAt: new Date(0) })
        .where(eq(schema.storeCoupons.id, expired.id));
      await expect(quote(buyer, 'EXPIRED')).rejects.toMatchObject(couponError);
      await coupons.create(storeId, {
        code: 'FULL',
        discountType: 'percentage',
        discountValue: 100,
      });
      await expect(quote(buyer, 'FULL')).resolves.toMatchObject({
        discountAmount: 1503,
        total: 199,
      });
      await db
        .update(schema.storeCheckoutSettings)
        .set({ shippingFee: 0 })
        .where(eq(schema.storeCheckoutSettings.storeId, storeId));
      try {
        await expect(quote(buyer, 'FULL')).rejects.toMatchObject(couponError);
      } finally {
        await db
          .update(schema.storeCheckoutSettings)
          .set({ shippingFee: 199 })
          .where(eq(schema.storeCheckoutSettings.storeId, storeId));
      }
    });

    it('honors the last use once across concurrent COD confirmations and retries', async () => {
      await coupons.create(storeId, {
        code: 'LASTUSE',
        discountType: 'fixed',
        discountValue: 301,
        usageLimit: 1,
      });
      const buyers = await Promise.all([shopper(storeId), shopper(storeId)]);
      const quotes = await Promise.all(
        buyers.map((buyer) => quote(buyer, 'LASTUSE')),
      );
      const keys = buyers.map(() => randomUUID());
      const results = await Promise.allSettled(
        buyers.map((buyer, i) => start(buyer, quotes[i].id, keys[i])),
      );
      const winner = results.findIndex(
        (result) => result.status === 'fulfilled',
      );
      expect(winner).toBeGreaterThanOrEqual(0);
      expect(results[1 - winner]).toMatchObject({
        status: 'rejected',
        reason: couponError,
      });
      const replay = await start(
        buyers[winner],
        quotes[winner].id,
        keys[winner],
      );
      expect(results[winner]).toEqual({ status: 'fulfilled', value: replay });
      expect(replay.order).toMatchObject({
        couponCode: 'LASTUSE',
        discountAmount: 301,
        total: 1401,
      });
      expect((await coupons.list(storeId)).items).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: 'LASTUSE',
            usedCount: 1,
            reservedCount: 0,
          }),
        ]),
      );
    });

    it('releases an expired Stripe reservation and finalizes the exact quoted amount', async () => {
      await coupons.create(storeId, {
        code: 'ONLINE',
        discountType: 'fixed',
        discountValue: 301,
        usageLimit: 1,
      });
      const buyers = await Promise.all([shopper(storeId), shopper(storeId)]);
      const firstQuote = await quote(buyers[0], 'ONLINE', 'online');
      await start(buyers[0], firstQuote.id);
      const firstSession = [...sessions.values()].at(-1)!;
      await expect(quote(buyers[1], 'ONLINE', 'online')).rejects.toMatchObject(
        couponError,
      );
      expect((await coupons.list(storeId)).items).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: 'ONLINE',
            usedCount: 0,
            reservedCount: 1,
          }),
        ]),
      );
      async function reconcile(session: CheckoutSession) {
        await checkout.processPurchaseEvent({
          accountId,
          environment: 'sandbox',
          eventType: 'checkout.session.completed',
          payload: { data: { object: { id: session.id } } },
        });
      }
      firstSession.status = 'expired';
      await reconcile(firstSession);
      const secondQuote = await quote(buyers[1], 'online', 'online');
      const attempt = await start(buyers[1], secondQuote.id);
      const sent = createSession.mock.lastCall![1];
      expect(sent.lineItems).toEqual([
        {
          quantity: 1,
          priceData: {
            currency: 'usd',
            productName: 'Coffee',
            productDescription: 'Whole bean × 3',
            unitAmount: 1202,
          },
        },
        {
          quantity: 1,
          priceData: {
            currency: 'usd',
            productName: 'Shipping',
            unitAmount: 199,
          },
        },
      ]);
      const paid = [...sessions.values()].at(-1)!;
      paid.status = 'complete';
      paid.paymentStatus = 'paid';
      paid.paymentIntentId = 'pi_coupon_test';
      retrievePaymentIntent.mockResolvedValue({
        id: paid.paymentIntentId,
        status: 'succeeded',
        amount: secondQuote.total,
        currency: 'usd',
        chargeId: 'ch_coupon_test',
        metadata: paid.metadata,
      });
      await reconcile(paid);
      await reconcile(paid);
      const [order] = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.attemptId, attempt.attemptId));
      expect(order).toMatchObject({
        couponCode: 'ONLINE',
        discountAmount: 301,
        total: 1401,
      });
      expect((await coupons.list(storeId)).items).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            code: 'ONLINE',
            usedCount: 1,
            reservedCount: 0,
          }),
        ]),
      );
    });
  },
);
