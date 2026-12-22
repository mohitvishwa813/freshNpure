// api/admin/hero.js – admin CRUD for hero_slides
// GET    /api/admin/hero
// POST   /api/admin/hero
// PATCH  /api/admin/hero?id=N
// DELETE /api/admin/hero?id=N
import { requireAdmin } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'
import ImageKit from 'imagekit'
import { z } from 'zod'

const schema = z.object({
  heading:     z.string().min(1).max(200),
  subheading:  z.string().max(400).optional(),
  button_text: z.string().max(80).optional(),
  button_link: z.string().max(200).optional(),
  image_url:   z.string().url(),
  file_id:     z.string().optional(),
  position:    z.number().int().min(0).optional(),
  is_active:   z.boolean().optional(),
})

function getIK() {
  return new ImageKit({
    publicKey:   process.env.VITE_IMAGEKIT_PUBLIC_KEY,
    privateKey:  process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.VITE_IMAGEKIT_URL_ENDPOINT,
  })
}

export default async function handler(req, res) {
  const user = await requireAdmin(req, res)
  if (!user) return
  const db = getDb()
  const { id } = req.query

  if (req.method === 'GET') {
    const { rows } = await db.execute('SELECT * FROM hero_slides ORDER BY position ASC')
    return res.json({ slides: rows })
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const parsed = schema.safeParse(body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })
    const d = parsed.data
    const { lastInsertRowid } = await db.execute({
      sql: `INSERT INTO hero_slides (heading, subheading, button_text, button_link, image_url, file_id, position, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [d.heading, d.subheading || null, d.button_text || null, d.button_link || null,
             d.image_url, d.file_id || '', d.position ?? 0, d.is_active !== false ? 1 : 0],
    })
    return res.status(201).json({ id: Number(lastInsertRowid) })
  }

  if (req.method === 'PATCH') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const parsed = schema.partial().safeParse(body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })
    const d = parsed.data
    const fieldMap = {
      heading: d.heading, subheading: d.subheading,
      button_text: d.button_text, button_link: d.button_link,
      image_url: d.image_url, file_id: d.file_id,
      position: d.position,
      is_active: d.is_active !== undefined ? (d.is_active ? 1 : 0) : undefined,
    }
    const fields = []; const args = []
    for (const [k, v] of Object.entries(fieldMap)) {
      if (v !== undefined) { fields.push(`${k} = ?`); args.push(v) }
    }
    if (fields.length) {
      args.push(Number(id))
      await db.execute({ sql: `UPDATE hero_slides SET ${fields.join(', ')} WHERE id = ?`, args })
    }
    return res.json({ ok: true })
  }

  if (req.method === 'DELETE') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const { rows } = await db.execute({ sql: 'SELECT file_id FROM hero_slides WHERE id = ?', args: [Number(id)] })
    await db.execute({ sql: 'DELETE FROM hero_slides WHERE id = ?', args: [Number(id)] })
    const fileId = rows[0]?.file_id
    if (fileId) try { await getIK().deleteFile(fileId) } catch {}
    return res.json({ ok: true })
  }

  res.status(405).end()
}
