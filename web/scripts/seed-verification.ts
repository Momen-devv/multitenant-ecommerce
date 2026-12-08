import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { hashPassword } from '../../src/common/utils/password-hash.util';

const databaseName = 'multitenant_ecommerce_frontend_verification';

async function seed() {
  const connectionString = process.env.FRONTEND_VERIFICATION_DATABASE_URL;
  if (!connectionString) {
    throw new Error('Set FRONTEND_VERIFICATION_DATABASE_URL before seeding.');
  }

  const database = new URL(connectionString);
  if (database.pathname !== `/${databaseName}` || database.search) {
    throw new Error(
      `Use a dedicated ${databaseName} database URL without query parameters.`,
    );
  }

  const password = process.env.FRONTEND_VERIFICATION_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error(
      'Set FRONTEND_VERIFICATION_PASSWORD to at least 12 characters.',
    );
  }

  const pool = new Pool({ connectionString: database.href });
  try {
    await migrate(drizzle(pool), { migrationsFolder: './drizzle' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('LOCK TABLE "user" IN SHARE ROW EXCLUSIVE MODE');
      if ((await client.query('SELECT 1 FROM "user" LIMIT 1')).rowCount) {
        throw new Error(
          'The verification database already contains users. Reuse the fixtures or start with a fresh database.',
        );
      }

      const passwordHash = await hashPassword(password);
      async function createUser(name: string, role = 'user') {
        const id = randomUUID();
        await client.query(
          'INSERT INTO "user" (id, name, email, email_verified, role) VALUES ($1,$2,$3,true,$4)',
          [id, name, `verification-${name}@example.invalid`, role],
        );
        await client.query(
          "INSERT INTO account (id, account_id, provider_id, user_id, password, updated_at) VALUES ($1,$2,'credential',$2,$3,now())",
          [randomUUID(), id, passwordHash],
        );
        return id;
      }

      const shopper = await createUser('shopper');
      await createUser('guest');
      const manager = await createUser('manager');
      const support = await createUser('support');
      await createUser('admin', 'platformSuperAdmin');
      await client.query(
        'UPDATE "user" SET phone_number = $1, phone_number_verified = true WHERE id = $2',
        ['+15550000000', shopper],
      );
      await client.query(
        'INSERT INTO user_addresses (id,user_id,label,recipient_name,recipient_phone,address_line_1,city,country_code) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
        [
          randomUUID(),
          shopper,
          'Home',
          'Verification Shopper',
          '+15550000000',
          '1 Test Street',
          'Cairo',
          'EG',
        ],
      );

      const plan = randomUUID();
      const price = randomUUID();
      await client.query(
        "INSERT INTO plans (id,name,code,provisioning_status,stripe_product_id) VALUES ($1,'Verification Plan','verification','ready','prod_verification_local')",
        [plan],
      );
      await client.query(
        "INSERT INTO plan_prices (id,plan_id,amount,interval) VALUES ($1,$2,1000,'month')",
        [price, plan],
      );

      const fixtures = [];
      for (const store of ['alpha', 'beta']) {
        const owner = await createUser(`owner-${store}`);
        const organization = randomUUID();
        const storeId = randomUUID();
        const productId = randomUUID();
        const slug = `verification-${store}`;
        await client.query(
          'INSERT INTO organization (id,name,slug,created_at) VALUES ($1,$2,$3,now())',
          [organization, slug, slug],
        );
        const members =
          store === 'alpha'
            ? [
                [owner, 'owner'],
                [manager, 'manager'],
                [support, 'support'],
              ]
            : [[owner, 'owner']];
        for (const [userId, role] of members) {
          await client.query(
            'INSERT INTO member (id,organization_id,user_id,role,created_at) VALUES ($1,$2,$3,$4,now())',
            [randomUUID(), organization, userId, role],
          );
        }
        await client.query(
          'INSERT INTO store (id,organization_id,owner_id,name,slug) VALUES ($1,$2,$3,$4,$4)',
          [storeId, organization, owner, slug],
        );
        await client.query(
          "INSERT INTO store_checkout_settings (store_id,delivery_countries,cash_on_delivery_enabled) VALUES ($1,ARRAY['EG'],true)",
          [storeId],
        );
        await client.query(
          "INSERT INTO subscriptions (id,store_id,plan_price_id,stripe_subscription_id,status) VALUES ($1,$2,$3,$4,'active')",
          [randomUUID(), storeId, price, `sub_verification_${store}`],
        );
        await client.query(
          "INSERT INTO products (id,store_id,name,slug,description,status,published_at) VALUES ($1,$2,$3,'verification-mug','A seeded test product.','published',now())",
          [productId, storeId, `Verification Mug ${store}`],
        );
        await client.query(
          "INSERT INTO product_variants (id,store_id,product_id,title,sku,barcode,price,inventory_policy,on_hand,reserved) VALUES ($1,$2,$3,'Default',$4,$4,1000,'untracked',null,null)",
          [randomUUID(), storeId, productId, `VERIFICATION-${store}`],
        );
        fixtures.push({ slug, storeId, productId });
      }
      await client.query('COMMIT');
      console.table(fixtures);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
