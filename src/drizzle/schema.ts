import {
  serial,
  pgTable,
  varchar,
  timestamp,
  integer,
  bigserial,
  text,
  real,
  pgEnum,
  primaryKey,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial().primaryKey(),
  username: varchar({ length: 255 }).notNull().unique(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar({ length: 255 }).notNull(),
});

export const profiles = pgTable('profiles_users', {
  id: serial().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  image: varchar({ length: 255 }).notNull(),
  institute_id: integer()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
});

export const profileUsers = pgTable(
  'profile_users',
  {
    user_id: integer(),
    institute_id: integer(),
    created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
    updated_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  },
  (table) => [
    primaryKey({ name: 'id', columns: [table.user_id, table.institute_id] }),
  ],
);

export const institutes = pgTable('institutes', {
  id: serial().primaryKey(),
  name: varchar({ length: 255 }).notNull(),
  abbreviation: varchar({ length: 10 }),
});

export const productStatusEnum = pgEnum('productStatus', [
  'listed',
  'unlisted',
  'sold',
]);
export const products = pgTable('products', {
  id: bigserial({ mode: 'number' }).primaryKey(),
  title: varchar(),
  category: varchar(),
  description: text(),
  price: real(),
  thumbnail: varchar(),
  status: productStatusEnum().default('listed'),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  update_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
});

export const productImages = pgTable('product_images', {
  url: varchar({ length: 255 }).notNull().primaryKey(),
  caption: varchar({ length: 255 }),
  productId: varchar({ length: 255 })
    .notNull()
    .references(() => products.id, { onDelete: 'cascade' }),
  created_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
  update_at: timestamp({ mode: 'date', withTimezone: true }).defaultNow(),
});
