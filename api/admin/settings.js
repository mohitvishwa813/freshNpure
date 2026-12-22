// api/admin/settings.js – GET + PATCH /api/admin/settings
import { requireAdmin } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'
import { z } from 'zod'

const schema = z.record(z.string(), z.string())

export default async function handler(req, res) {
  const user = await requireAdmin(req, res)
  if (!user) return
  const db = getDb()

  if (req.method === 'GET') {
    const { rows } = await db.execute('SELECT key, value FROM site_settings')
    const settings = Object.fromEntries(rows.map(r => [r.key, r.value]))
    return res.json({ settings })
  }

  if (req.method === 'PATCH') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const parsed = schema.safeParse(body)
    if (!parsed.success) return res.status(400).json({ error: 'Invalid settings format' })
    for (const [key, value] of Object.entries(parsed.data)) {
      await db.execute({
        sql: 'INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)',
        args: [key, value],
      })
    }
    return res.json({ ok: true })
  }

  res.status(405).end()
}
