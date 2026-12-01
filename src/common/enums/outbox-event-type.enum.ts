export enum OutboxEventType {
  NOTIFICATION_INTENT = 'notification.intent',
  PLAN_PROVISIONING_REQUESTED = 'plan.provisioning.requested',
  ORDER_EMAIL_INTENT = 'order.email.intent',
  ORDER_REFUND_REQUESTED = 'order.refund.requested',
  PRODUCT_SEARCH_SYNC = 'product.search.sync',
}
