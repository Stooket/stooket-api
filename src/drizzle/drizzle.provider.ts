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
      // host: configService.get<string>('DATABASE_HOST'),
      // port: configService.get<number>('DATABASSE_PORT'),
      // user: configService.get<string>('DATABASE_USER'),
      // password: configService.get<string>('DATABASE_PASSWORD'),
      // database: configService.get<string>('DATABASE_NAME'),
    })
    const db = drizzle({ client: pool, schema })
    return db
  },
  export: [DrizzleAsyncProvider],
}
