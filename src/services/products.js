// src/services/products.js
// Public product read queries — uses READ-ONLY Turso token
// NEVER selects password_hash or user private data
import { db } from '../lib/turso'

/** Fetch all active products with their images and category */
export async function getProducts({ categorySlug, search, featured } = {}) {
  let sql = `
    SELECT p.id, p.slug, p.name, p.category_id, p.price, p.size,
           p.short_description, p.in_stock, p.is_featured, p.is_active,
           p.benefits, p.created_at,
           c.name as category_name, c.slug as category_slug,
           (SELECT url FROM product_images WHERE product_id = p.id ORDER BY position ASC LIMIT 1) as main_image
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
  `
  const args = []

  if (categorySlug) {
    sql += ' AND c.slug = ?'
    args.push(categorySlug)
  }
  if (search) {
    sql += ' AND (p.name LIKE ? OR p.short_description LIKE ?)'
    args.push(`%${search}%`, `%${search}%`)
  }
  if (featured) {
    sql += ' AND p.is_featured = 1'
  }
  sql += ' ORDER BY p.is_featured DESC, p.created_at DESC'

  const { rows } = await db.execute({ sql, args })
  return rows.map(r => ({
    ...r,
    benefits: r.benefits ? JSON.parse(r.benefits) : [],
  }))
}

/** Fetch a single product by slug with all images */
export async function getProductBySlug(slug) {
  const { rows } = await db.execute({
    sql: `SELECT p.id, p.slug, p.name, p.category_id, p.price, p.size,
                 p.short_description, p.description, p.benefits,
                 p.in_stock, p.is_featured, p.is_active, p.created_at, p.updated_at,
                 c.name as category_name, c.slug as category_slug
          FROM products p
          LEFT JOIN categories c ON p.category_id = c.id
          WHERE p.slug = ? AND p.is_active = 1`,
    args: [slug],
  })
  if (!rows[0]) return null
  const product = { ...rows[0], benefits: rows[0].benefits ? JSON.parse(rows[0].benefits) : [] }

  const { rows: images } = await db.execute({
    sql: 'SELECT id, url, file_id, position FROM product_images WHERE product_id = ? ORDER BY position ASC',
    args: [product.id],
  })
  product.images = images
  return product
}

/** Fetch related products (same category, excluding current) */
export async function getRelatedProducts(categoryId, excludeId, limit = 4) {
  const { rows } = await db.execute({
    sql: `SELECT p.id, p.slug, p.name, p.price, p.size, p.short_description, p.in_stock,
                 c.name as category_name, c.slug as category_slug,
                 (SELECT url FROM product_images WHERE product_id = p.id ORDER BY position ASC LIMIT 1) as main_image
          FROM products p
          LEFT JOIN categories c ON p.category_id = c.id
          WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
          LIMIT ?`,
    args: [categoryId, excludeId, limit],
  })
  return rows
}
