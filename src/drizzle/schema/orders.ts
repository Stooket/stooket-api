import { json, pgEnum, pgTable, real, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { users } from './users'
import { products } from './products'
import { relations } from 'drizzle-orm'

export const orderStatusEnum = pgEnum('orderStatus', [
  'to-confirm',
  'in-progress',
  'completed',
  'cancelled',
])
export const orders = pgTable('orders', {
  id: uuid().primaryKey().defaultRandom(),
  seller: uuid()
    .notNull()
    .references(() => users.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),
  buyer: uuid()
    .notNull()
    .references(() => users.id, {
      onDelete: 'cascade',
      onUpdate: 'cascade',
    }),
  buyer_phone_number: varchar({ length: 20 }).notNull(),
  message: text(),
  location: text(),
  total_price: real(),
  status: orderStatusEnum().default('to-confirm'),
  completed_at: timestamp('completed_at', { mode: 'date', withTimezone: true }),
  cancellation_info: json('cancellation_info').$type<{
    cancelled_by: 'buyer' | 'seller' | 'system' | string
    reason: string
    cancelled_at: Date
  }>(),
  product_id: uuid()
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
})

export const ordersRelations = relations(orders, ({ one }) => ({
  buyer: one(users, {
    fields: [orders.buyer],
    references: [users.id],
  }),
  seller: one(users, {
    fields: [orders.seller],
    references: [users.id],
  }),
  product: one(products, {
    fields: [orders.product_id],
    references: [products.id],
  }),
}))
