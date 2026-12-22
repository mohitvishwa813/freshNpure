// api/admin/customers.js – GET /api/admin/customers (read-only, admin only)
import { requireAdmin } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()
  const user = await requireAdmin(req, res)
  if (!user) return
  const db = getDb()
  // Never select password_hash
  const { rows } = await db.execute(
    `SELECT id, name, email, phone, role, created_at
     FROM users
     WHERE role = 'customer'
     ORDER BY created_at DESC`
  )
  res.json({ customers: rows })
}
