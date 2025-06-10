import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'
import { ConfigService } from '@nestjs/config'

export const DrizzleAsyncProvider = 'drizzleProvider'

export const drizzleProvider = {
  provide: DrizzleAsyncProvider,
  inject: [ConfigService],
  useFactory: async (configService: ConfigService) => {
    const pool = new Pool({
      connectionString: configService.get<string>('DATABASE_URL'),
    })
    const db = drizzle({ client: pool, schema })
    return db
  },
  export: [DrizzleAsyncProvider],
}
