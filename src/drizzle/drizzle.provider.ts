import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'
import { DATABASE_URL } from 'src/utils/constant'
export const DrizzleAsyncProvider = 'drizzleProvider'

export const drizzleProvider = {
  provide: DrizzleAsyncProvider,
  useFactory: async () => {
    const pool = new Pool({
      connectionString: DATABASE_URL,
    })
    const db = drizzle({ client: pool, schema })
    return db
  },
  export: [DrizzleAsyncProvider],
}
