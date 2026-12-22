// api/admin/categories.js – admin CRUD for categories
// GET    /api/admin/categories
// POST   /api/admin/categories
// PATCH  /api/admin/categories?id=N
// DELETE /api/admin/categories?id=N
import { requireAdmin } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
})

export default async function handler(req, res) {
  const user = await requireAdmin(req, res)
  if (!user) return
  const db = getDb()
  const { id } = req.query

  if (req.method === 'GET') {
    const { rows } = await db.execute('SELECT * FROM categories ORDER BY name ASC')
    return res.json({ categories: rows })
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const parsed = schema.safeParse(body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })
    const { lastInsertRowid } = await db.execute({
      sql: 'INSERT INTO categories (name, slug) VALUES (?, ?)',
      args: [parsed.data.name, parsed.data.slug],
    })
    return res.status(201).json({ id: Number(lastInsertRowid) })
  }

  if (req.method === 'PATCH') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const parsed = schema.partial().safeParse(body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })
    const fields = []; const args = []
    if (parsed.data.name !== undefined) { fields.push('name = ?'); args.push(parsed.data.name) }
    if (parsed.data.slug !== undefined) { fields.push('slug = ?'); args.push(parsed.data.slug) }
    if (fields.length) {
      args.push(Number(id))
      await db.execute({ sql: `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`, args })
    }
    return res.json({ ok: true })
  }

  if (req.method === 'DELETE') {
    if (!id) return res.status(400).json({ error: 'id required' })
    await db.execute({ sql: 'DELETE FROM categories WHERE id = ?', args: [Number(id)] })
    return res.json({ ok: true })
  }

  res.status(405).end()
}
