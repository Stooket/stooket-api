import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'
import { DATABASE_URL } from 'src/utils/constant'

export default defineConfig({
  schema: './src/drizzle/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: DATABASE_URL!,
  },
})
