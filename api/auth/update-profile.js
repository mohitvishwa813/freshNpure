// api/auth/update-profile.js – PATCH /api/auth/update-profile
// Lets a logged-in customer update their name, phone, and/or password
import { requireAuth } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const schema = z.object({
  name:        z.string().min(2).max(80).optional(),
  phone:       z.string().max(15).optional(),
  oldPassword: z.string().optional(),
  newPassword: z.string().min(8).optional(),
})

export default async function handler(req, res) {
  if (req.method !== 'PATCH') return res.status(405).end()
  const jwtUser = await requireAuth(req, res)
  if (!jwtUser) return

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  const parsed = schema.safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })

  const { name, phone, oldPassword, newPassword } = parsed.data
  const db = getDb()

  // If changing password, verify old one
  if (newPassword) {
    if (!oldPassword) return res.status(400).json({ error: 'Current password is required' })
    const { rows } = await db.execute({
      sql: 'SELECT password_hash FROM users WHERE id = ?',
      args: [jwtUser.id],
    })
    const ok = await bcrypt.compare(oldPassword, rows[0]?.password_hash || '')
    if (!ok) return res.status(400).json({ error: 'Current password is incorrect' })
    const newHash = await bcrypt.hash(newPassword, 12)
    await db.execute({ sql: 'UPDATE users SET password_hash = ? WHERE id = ?', args: [newHash, jwtUser.id] })
  }

  if (name !== undefined || phone !== undefined) {
    const fields = []
    const args = []
    if (name !== undefined) { fields.push('name = ?'); args.push(name) }
    if (phone !== undefined) { fields.push('phone = ?'); args.push(phone) }
    args.push(jwtUser.id)
    await db.execute({ sql: `UPDATE users SET ${fields.join(', ')} WHERE id = ?`, args })
  }

  res.json({ ok: true })
}
