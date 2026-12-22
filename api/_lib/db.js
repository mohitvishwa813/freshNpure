// api/_lib/db.js – shared Turso client for serverless functions (write token)
import { createClient } from '@libsql/client'

/** Returns a Turso client with WRITE permissions (server-only) */
export function getDb() {
  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_WRITE_TOKEN) {
    throw new Error('Missing TURSO_DATABASE_URL or TURSO_WRITE_TOKEN env vars')
  }
  return createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_WRITE_TOKEN,
  })
}
