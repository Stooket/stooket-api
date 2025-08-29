// notification-context.ts

export const NotificationContext = {
  // Buyer-related
  ORDER_PLACED: 'order_placed',
  ORDER_CONFIRMED: 'order_confirmed',
  ORDER_PAID: 'order_paid',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  ORDER_COMPLETED: 'order_completed_seller',
  ORDER_CANCELLED: 'order_cancelled',
  REFUND_ISSUED: 'refund_issued',
  PRICE_DROP: 'price_drop',
  WISHLIST_BACK_IN_STOCK: 'wishlist_back_in_stock',
  DISCOUNT_OFFER: 'discount_offer',

  // Seller-related
  NEW_ORDER: 'new_order',
  ORDER_PAID_SELLER: 'order_paid_seller',
  ORDER_IN_PROGRESS: 'order_in_progress',
  SHIP_REMINDER: 'ship_reminder',
  ORDER_DELIVERED_SELLER: 'order_delivered_seller',
  ORDER_COMPLETED_SELLER: 'order_completed_seller',
  ORDER_CANCELLED_BY_BUYER: 'order_cancelled_by_buyer',
  DISPUTE_OPENED: 'dispute_opened',
  NEW_REVIEW: 'new_review',
  LOW_STOCK: 'low_stock',
  ITEM_SOLD_OUT: 'item_sold_out',

  // General (both buyer & seller)
  NEW_MESSAGE: 'new_message',
  SYSTEM_ANNOUNCEMENT: 'system_announcement',
  PROMOTION: 'promotion',
  ACCOUNT_UPDATE: 'account_update',
  SECURITY_ALERT: 'security_alert',
  NEW_LISTING_FROM_FOLLOWED_SELLER: 'new_listing_from_followed_seller',
} as const

export type NotificationContextType = (typeof NotificationContext)[keyof typeof NotificationContext]
