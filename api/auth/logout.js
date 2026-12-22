// api/auth/logout.js – POST /api/auth/logout
import { buildClearCookie } from '../_lib/auth.js'

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  res.setHeader('Set-Cookie', buildClearCookie())
  res.json({ ok: true })
}
