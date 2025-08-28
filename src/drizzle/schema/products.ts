import {
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { users } from './users'
import { relations } from 'drizzle-orm'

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

export const productsRelations = relations(products, ({ one, many }) => ({
  user: one(users, {
    fields: [products.user_id],
    references: [users.id],
  }),
  images: many(productImages),
}))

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

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.product_id],
    references: [products.id],
  }),
}))
