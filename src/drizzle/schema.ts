import { relations } from 'drizzle-orm'
import {
  serial,
  pgTable,
  varchar,
  timestamp,
  integer,
  text,
  real,
  pgEnum,
  boolean,
  json,
  uuid,
  primaryKey,
  date,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  username: varchar({ length: 255 }).unique(),
  email: varchar({ length: 255 }).unique(),
  password: varchar({ length: 255 }),
  refresh_token: varchar(),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
})

export const profiles = pgTable('profiles', {
  user_id: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' })
    .primaryKey(),
  name: varchar({ length: 255 }),
  image: varchar({ length: 255 }).default('/profile.jpg'),
  phone_number: varchar({ length: 20 }),
  is_student: boolean().default(false),
  institute_id: integer().references(() => institutes.id, { onDelete: 'cascade' }),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
})

export const institutes = pgTable('institutes', {
  id: serial().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  abbreviation: varchar({ length: 10 }),
})

export const productStatusEnum = pgEnum('productStatus', ['listed', 'unlisted', 'sold'])
export const products = pgTable('products', {
  id: uuid().primaryKey().defaultRandom(),
  title: varchar(),
  category: varchar(),
  description: text(),
  price: real(),
  thumbnail: varchar(),
  status: productStatusEnum().default('listed'),
  user_id: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
})

export const productImages = pgTable(
  'product_images',
  {
    url: varchar({ length: 255 }).notNull(),
    caption: varchar({ length: 255 }),
    product_id: uuid()
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
    updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  },
  (productImage) => [
    primaryKey({
      name: 'id',
      columns: [productImage.url, productImage.product_id, productImage.caption],
    }),
  ],
)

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

export const notificationStatusEnum = pgEnum('notificationStatus', ['sent', 'pending', 'read'])
export const notificationSenderTypeEnum = pgEnum('notificationSenderType', ['user', 'system'])
export const notifications = pgTable('notifications', {
  id: uuid().primaryKey().defaultRandom(),
  receiver: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  context: varchar({ length: 255 }),
  content: json('content').$type<{
    title: string
    message: string
    link?: string
    image?: string
  }>(),
  status: notificationStatusEnum().default('pending'),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
})

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.user_id],
    references: [users.id],
  }),
  institute: one(institutes, {
    fields: [profiles.institute_id],
    references: [institutes.id],
  }),
}))

export const usersRelations = relations(users, ({ one, many }) => ({
  products: many(products),
  profile: one(profiles),
  notifications: many(notifications),
}))

export const productsRelations = relations(products, ({ one, many }) => ({
  user: one(users, {
    fields: [products.user_id],
    references: [users.id],
  }),
  images: many(productImages),
}))

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.product_id],
    references: [products.id],
  }),
}))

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

export const institutesRelations = relations(institutes, ({ one }) => ({
  profile: one(profiles),
}))

export const notificationsRelations = relations(notifications, ({ one }) => ({
  receiver: one(users, {
    fields: [notifications.receiver],
    references: [users.id],
  }),
}))
