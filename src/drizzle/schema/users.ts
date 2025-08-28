import { relations } from 'drizzle-orm'
import { pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { profiles } from './profiles'
import { products } from './products'

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  username: varchar({ length: 255 }).unique(),
  email: varchar({ length: 255 }).unique(),
  password: varchar({ length: 255 }),
  refresh_token: varchar(),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
})

export const usersRelations = relations(users, ({ one, many }) => ({
  products: many(products),
  profile: one(profiles),
}))
