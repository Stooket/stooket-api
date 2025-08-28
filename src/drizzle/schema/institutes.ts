import { pgTable, serial, varchar } from 'drizzle-orm/pg-core'
import { profiles } from './profiles'
import { relations } from 'drizzle-orm'

export const institutes = pgTable('institutes', {
  id: serial().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  abbreviation: varchar({ length: 10 }),
})

export const institutesRelations = relations(institutes, ({ one }) => ({
  profile: one(profiles),
}))
