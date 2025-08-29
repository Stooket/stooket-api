import { json, pgEnum, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { users } from './users'
import { relations } from 'drizzle-orm'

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

export const notificationsRelations = relations(notifications, ({ one }) => ({
  receiver: one(users, {
    fields: [notifications.receiver],
    references: [users.id],
  }),
}))
