// api/auth/me.js – GET /api/auth/me
// Returns the current user from the JWT cookie (or 401)
import { requireAuth } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()
  const jwtUser = await requireAuth(req, res)
  if (!jwtUser) return

  const db = getDb()
  const { rows } = await db.execute({
    sql: 'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?',
    args: [jwtUser.id],
  })
  if (!rows[0]) return res.status(404).json({ error: 'User not found' })
  res.json({ user: rows[0] })
}
