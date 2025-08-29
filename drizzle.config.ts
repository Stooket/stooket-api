import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'
import { DATABASE_URL } from 'src/utils/constant'

export default defineConfig({
  schema: './src/drizzle/schema',
  dialect: 'postgresql',
  dbCredentials: {
    url: DATABASE_URL!,
  },
})
