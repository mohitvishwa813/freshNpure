// api/admin/products.js – admin CRUD for products + product_images
// GET    /api/admin/products          – list all (with images)
// POST   /api/admin/products          – create
// PATCH  /api/admin/products?id=N     – update
// DELETE /api/admin/products?id=N     – delete (also removes IK images)
import { requireAdmin } from '../_lib/auth.js'
import { getDb } from '../_lib/db.js'
import ImageKit from 'imagekit'
import { z } from 'zod'

const productSchema = z.object({
  slug:              z.string().min(1).regex(/^[a-z0-9-]+$/),
  name:              z.string().min(1).max(200),
  category_id:       z.number().int().positive(),
  price:             z.number().positive(),
  size:              z.string().min(1),
  short_description: z.string().max(300).optional(),
  description:       z.string().optional(),
  benefits:          z.array(z.string()).optional(),
  in_stock:          z.boolean().optional(),
  is_featured:       z.boolean().optional(),
  is_active:         z.boolean().optional(),
  images:            z.array(z.object({
    url:      z.string().url(),
    file_id:  z.string(),
    position: z.number().int().min(0),
  })).optional(),
})

function getImageKit() {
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

  // ── GET: list all products with images ───────────────────────
  if (req.method === 'GET') {
    const { rows: products } = await db.execute(
      `SELECT p.*, c.name as category_name
       FROM products p LEFT JOIN categories c ON p.category_id = c.id
       ORDER BY p.created_at DESC`
    )
    const { rows: images } = await db.execute(
      'SELECT * FROM product_images ORDER BY position ASC'
    )
    const imageMap = {}
    for (const img of images) {
      if (!imageMap[img.product_id]) imageMap[img.product_id] = []
      imageMap[img.product_id].push(img)
    }
    const result = products.map(p => ({
      ...p,
      benefits: p.benefits ? JSON.parse(p.benefits) : [],
      images: imageMap[p.id] || [],
    }))
    return res.json({ products: result })
  }

  // ── POST: create product ──────────────────────────────────────
  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const parsed = productSchema.safeParse(body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })
    const d = parsed.data

    const { lastInsertRowid } = await db.execute({
      sql: `INSERT INTO products
            (slug, name, category_id, price, size, short_description, description,
             benefits, in_stock, is_featured, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [d.slug, d.name, d.category_id, d.price, d.size,
             d.short_description || null, d.description || null,
             JSON.stringify(d.benefits || []),
             d.in_stock !== false ? 1 : 0,
             d.is_featured ? 1 : 0,
             d.is_active !== false ? 1 : 0],
    })

    const productId = Number(lastInsertRowid)
    if (d.images?.length) {
      for (const img of d.images) {
        await db.execute({
          sql: 'INSERT INTO product_images (product_id, url, file_id, position) VALUES (?, ?, ?, ?)',
          args: [productId, img.url, img.file_id, img.position],
        })
      }
    }
    return res.status(201).json({ id: productId })
  }

  // ── PATCH: update product ─────────────────────────────────────
  if (req.method === 'PATCH') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
    const parsed = productSchema.partial().safeParse(body)
    if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message })
    const d = parsed.data

    const fields = []
    const args = []
    const fieldMap = {
      slug: d.slug, name: d.name, category_id: d.category_id,
      price: d.price, size: d.size, short_description: d.short_description,
      description: d.description,
      benefits: d.benefits !== undefined ? JSON.stringify(d.benefits) : undefined,
      in_stock: d.in_stock !== undefined ? (d.in_stock ? 1 : 0) : undefined,
      is_featured: d.is_featured !== undefined ? (d.is_featured ? 1 : 0) : undefined,
      is_active: d.is_active !== undefined ? (d.is_active ? 1 : 0) : undefined,
    }
    for (const [k, v] of Object.entries(fieldMap)) {
      if (v !== undefined) { fields.push(`${k} = ?`); args.push(v) }
    }
    if (fields.length) {
      fields.push('updated_at = ?')
      args.push(new Date().toISOString())
      args.push(Number(id))
      await db.execute({ sql: `UPDATE products SET ${fields.join(', ')} WHERE id = ?`, args })
    }

    // Replace images if provided
    if (d.images !== undefined) {
      // Get old images to delete from IK
      const { rows: oldImgs } = await db.execute({
        sql: 'SELECT file_id FROM product_images WHERE product_id = ?',
        args: [Number(id)],
      })
      await db.execute({ sql: 'DELETE FROM product_images WHERE product_id = ?', args: [Number(id)] })
      for (const img of d.images) {
        await db.execute({
          sql: 'INSERT INTO product_images (product_id, url, file_id, position) VALUES (?, ?, ?, ?)',
          args: [Number(id), img.url, img.file_id, img.position],
        })
      }
      // Delete removed images from ImageKit
      const newFileIds = new Set(d.images.map(i => i.file_id))
      const ik = getImageKit()
      for (const old of oldImgs) {
        if (!newFileIds.has(old.file_id) && old.file_id) {
          try { await ik.deleteFile(old.file_id) } catch {}
        }
      }
    }
    return res.json({ ok: true })
  }

  // ── DELETE: delete product + images ──────────────────────────
  if (req.method === 'DELETE') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const { rows: imgs } = await db.execute({
      sql: 'SELECT file_id FROM product_images WHERE product_id = ?',
      args: [Number(id)],
    })
    await db.execute({ sql: 'DELETE FROM products WHERE id = ?', args: [Number(id)] })
    // Cascade handles product_images, but also clean up IK
    const ik = getImageKit()
    for (const img of imgs) {
      if (img.file_id) try { await ik.deleteFile(img.file_id) } catch {}
    }
    return res.json({ ok: true })
  }

  res.status(405).end()
}
