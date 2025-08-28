import { boolean, integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { users } from './users'
import { institutes } from './institutes'
import { relations } from 'drizzle-orm'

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
