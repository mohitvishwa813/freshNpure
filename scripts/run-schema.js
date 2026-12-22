// scripts/run-schema.js – run once to create all tables
// Usage: node scripts/run-schema.js
import 'dotenv/config'
import { createClient } from '@libsql/client'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const sql = readFileSync(path.join(__dirname, '../schema.sql'), 'utf8')

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_WRITE_TOKEN,
})

const statements = sql
  .split(';')
  .map(s => s.trim())
  .filter(Boolean)

for (const stmt of statements) {
  await db.execute(stmt)
}
console.log('✅ Schema created successfully.')
