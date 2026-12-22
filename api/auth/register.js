// api/auth/register.js – POST /api/auth/register
import { getDb } from '../_lib/db.js'
import { signToken, buildSetCookie } from '../_lib/auth.js'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const schema = z.object({
  name:     z.string().min(2).max(80),
  email:    z.string().email(),
  phone:    z.string().max(15).optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

// Simple rate limiter
const attempts = new Map()
function rateLimit(ip) {
  const now = Date.now()
  const entry = attempts.get(ip) || { count: 0, reset: now + 60_000 }
  if (now > entry.reset) { entry.count = 0; entry.reset = now + 60_000 }
  entry.count++
  attempts.set(ip, entry)
  return entry.count > 5
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown'
  if (rateLimit(ip)) return res.status(429).json({ error: 'Too many requests. Try again later.' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  const parsed = schema.safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })

  const { name, email, phone, password } = parsed.data
  const db = getDb()

  // Check existing
  const { rows: existing } = await db.execute({
    sql: 'SELECT id FROM users WHERE email = ?',
    args: [email],
  })
  if (existing.length > 0) return res.status(409).json({ error: 'An account with this email already exists.' })

  const password_hash = await bcrypt.hash(password, 12)
  const { lastInsertRowid } = await db.execute({
    sql: 'INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
    args: [name, email, phone || null, password_hash],
  })

  const token = await signToken({ id: Number(lastInsertRowid), name, email, role: 'customer' })
  res.setHeader('Set-Cookie', buildSetCookie(token))
  res.status(201).json({ user: { id: Number(lastInsertRowid), name, email, phone, role: 'customer' } })
}
