// api/auth/login.js – POST /api/auth/login
// Validates credentials, issues httpOnly JWT cookie
import { getDb } from '../_lib/db.js'
import { signToken, buildSetCookie } from '../_lib/auth.js'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const schema = z.object({
  email:    z.string().email(),
  password: z.string().min(6),
})

// Simple in-memory rate limiter (per IP, resets on cold start)
const attempts = new Map()
function rateLimit(ip) {
  const now = Date.now()
  const entry = attempts.get(ip) || { count: 0, reset: now + 60_000 }
  if (now > entry.reset) { entry.count = 0; entry.reset = now + 60_000 }
  entry.count++
  attempts.set(ip, entry)
  return entry.count > 10 // 10 attempts per minute
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown'
  if (rateLimit(ip)) return res.status(429).json({ error: 'Too many attempts. Try again later.' })

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  const parsed = schema.safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })

  const { email, password } = parsed.data
  const db = getDb()

  // Never select password_hash outside server
  const { rows } = await db.execute({
    sql: 'SELECT id, name, email, phone, role, password_hash FROM users WHERE email = ?',
    args: [email],
  })
  const user = rows[0]

  if (!user) return res.status(401).json({ error: 'Invalid email or password' })

  const match = await bcrypt.compare(password, user.password_hash)
  if (!match) return res.status(401).json({ error: 'Invalid email or password' })

  const token = await signToken({ id: user.id, name: user.name, email: user.email, role: user.role })
  res.setHeader('Set-Cookie', buildSetCookie(token))
  res.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } })
}
