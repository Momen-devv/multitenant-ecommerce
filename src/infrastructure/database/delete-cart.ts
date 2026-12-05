import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { carts } from './schema/carts.schema';
import { checkoutQuotes } from './schema/orders.schema';
import type * as schema from './schema/schema';

export async function deleteCart(
  tx: Pick<NodePgDatabase<typeof schema>, 'delete'>,
  cartId: string,
) {
  // Clear the quote foreign keys on retained attempts before the Cart
  // deletion also clears their Cart foreign keys.
  await tx.delete(checkoutQuotes).where(eq(checkoutQuotes.cartId, cartId));
  return tx.delete(carts).where(eq(carts.id, cartId));
}
