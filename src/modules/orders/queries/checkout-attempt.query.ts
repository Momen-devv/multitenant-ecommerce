import {
  defineApiQuery,
  enumCodec,
  filter,
  timestampCodec,
  uuidCodec,
} from '@/common/api-query';
import {
  checkoutAttempts,
  checkoutAttemptStatus,
} from '@/infrastructure/database/schema/orders.schema';

export const checkoutAttemptQuery = defineApiQuery({
  resource: 'checkout-attempts',
  primaryKey: { field: 'id', column: checkoutAttempts.id, codec: uuidCodec },
  defaultSort: [
    { field: 'createdAt', direction: 'desc' },
    { field: 'id', direction: 'desc' },
  ],
  fields: {
    id: checkoutAttempts.id,
    createdAt: checkoutAttempts.createdAt,
    storeId: checkoutAttempts.storeId,
    status: checkoutAttempts.status,
  },
  sortable: {
    createdAt: { column: checkoutAttempts.createdAt, codec: timestampCodec },
    id: { column: checkoutAttempts.id, codec: uuidCodec },
  },
  filters: {
    storeId: filter(checkoutAttempts.storeId, uuidCodec, ['eq']),
    status: filter(
      checkoutAttempts.status,
      enumCodec(checkoutAttemptStatus.enumValues),
      ['eq'],
    ),
  },
  searchable: [],
});
