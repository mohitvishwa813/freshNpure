// src/services/admin.js
// Direct Turso DB operations for Admin panel (no backend server required)
import { db } from '../lib/turso'

// ── PRODUCTS ──
export async function getAdminProducts() {
  const { rows: products } = await db.execute(`
    SELECT p.*, c.name as category_name 
    FROM products p 
    LEFT JOIN categories c ON p.category_id = c.id 
    ORDER BY p.id DESC
  `)

  // Fetch images for each product
  const { rows: images } = await db.execute(`SELECT * FROM product_images ORDER BY position ASC`)

  const productsWithImages = products.map(p => {
    let benefits = []
    try {
      benefits = typeof p.benefits === 'string' ? JSON.parse(p.benefits) : (p.benefits || [])
    } catch {
      benefits = []
    }
    return {
      ...p,
      benefits,
      images: images.filter(img => img.product_id === p.id),
    }
  })

  return productsWithImages
}

export async function saveAdminProduct(data, id = null) {
  const benefitsJson = JSON.stringify(data.benefits || [])

  if (id) {
    // Update existing product
    await db.execute({
      sql: `UPDATE products SET 
              name = ?, slug = ?, category_id = ?, price = ?, size = ?, 
              short_description = ?, description = ?, benefits = ?, 
              in_stock = ?, is_featured = ?, is_active = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')
            WHERE id = ?`,
      args: [
        data.name, data.slug, data.category_id || null, data.price, data.size,
        data.short_description || '', data.description || '', benefitsJson,
        data.in_stock ? 1 : 0, data.is_featured ? 1 : 0, data.is_active ? 1 : 0,
        id,
      ],
    })

    // If new images provided, sync images
    if (data.images) {
      await db.execute({ sql: 'DELETE FROM product_images WHERE product_id = ?', args: [id] })
      for (let i = 0; i < data.images.length; i++) {
        const img = data.images[i]
        await db.execute({
          sql: 'INSERT INTO product_images (product_id, url, file_id, position) VALUES (?, ?, ?, ?)',
          args: [id, img.url, img.file_id || '', i],
        })
      }
    }
    return id
  } else {
    // Insert new product
    const res = await db.execute({
      sql: `INSERT INTO products 
            (name, slug, category_id, price, size, short_description, description, benefits, in_stock, is_featured, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        data.name, data.slug, data.category_id || null, data.price, data.size,
        data.short_description || '', data.description || '', benefitsJson,
        data.in_stock ? 1 : 0, data.is_featured ? 1 : 0, data.is_active ? 1 : 0,
      ],
    })

    const newId = Number(res.lastInsertRowid)

    if (data.images && data.images.length > 0) {
      for (let i = 0; i < data.images.length; i++) {
        const img = data.images[i]
        await db.execute({
          sql: 'INSERT INTO product_images (product_id, url, file_id, position) VALUES (?, ?, ?, ?)',
          args: [newId, img.url, img.file_id || '', i],
        })
      }
    }
    return newId
  }
}

export async function deleteAdminProduct(id) {
  await db.execute({ sql: 'DELETE FROM product_images WHERE product_id = ?', args: [id] })
  await db.execute({ sql: 'DELETE FROM products WHERE id = ?', args: [id] })
}

export async function toggleProductField(id, field, value) {
  await db.execute({
    sql: `UPDATE products SET ${field} = ? WHERE id = ?`,
    args: [value ? 1 : 0, id],
  })
}

// ── CATEGORIES ──
export async function getAdminCategories() {
  const { rows } = await db.execute('SELECT * FROM categories ORDER BY id ASC')
  return rows || []
}

export async function saveAdminCategory({ name, slug }, id = null) {
  if (id) {
    await db.execute({
      sql: 'UPDATE categories SET name = ?, slug = ? WHERE id = ?',
      args: [name, slug, id],
    })
  } else {
    await db.execute({
      sql: 'INSERT INTO categories (name, slug) VALUES (?, ?)',
      args: [name, slug],
    })
  }
}

export async function deleteAdminCategory(id) {
  await db.execute({ sql: 'UPDATE products SET category_id = NULL WHERE category_id = ?', args: [id] })
  await db.execute({ sql: 'DELETE FROM categories WHERE id = ?', args: [id] })
}

// ── HERO SLIDES ──
export async function getAdminHeroSlides() {
  const { rows } = await db.execute('SELECT * FROM hero_slides ORDER BY position ASC, id ASC')
  return rows || []
}

export async function saveAdminHeroSlide(data, id = null) {
  if (id) {
    await db.execute({
      sql: `UPDATE hero_slides SET 
              heading = ?, subheading = ?, button_text = ?, button_link = ?, 
              image_url = ?, file_id = ?, position = ?, is_active = ? 
            WHERE id = ?`,
      args: [
        data.heading, data.subheading || '', data.button_text || '', data.button_link || '',
        data.image_url, data.file_id || '', data.position || 0, data.is_active ? 1 : 0, id,
      ],
    })
  } else {
    await db.execute({
      sql: `INSERT INTO hero_slides (heading, subheading, button_text, button_link, image_url, file_id, position, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        data.heading, data.subheading || '', data.button_text || '', data.button_link || '',
        data.image_url, data.file_id || '', data.position || 0, data.is_active ? 1 : 0,
      ],
    })
  }
}

export async function deleteAdminHeroSlide(id) {
  await db.execute({ sql: 'DELETE FROM hero_slides WHERE id = ?', args: [id] })
}

export async function toggleHeroSlideActive(id, currentActive) {
  await db.execute({
    sql: 'UPDATE hero_slides SET is_active = ? WHERE id = ?',
    args: [currentActive ? 0 : 1, id],
  })
}

// ── SITE SETTINGS ──
export async function getAdminSettings() {
  const { rows } = await db.execute('SELECT key, value FROM site_settings')
  return Object.fromEntries(rows.map(r => [r.key, r.value]))
}

export async function saveAdminSettings(settingsObj) {
  for (const [key, value] of Object.entries(settingsObj)) {
    await db.execute({
      sql: 'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      args: [key, String(value || '')],
    })
  }
}

// ── CUSTOMERS ──
export async function getAdminCustomers() {
  const { rows } = await db.execute('SELECT id, name, email, phone, role, created_at FROM users ORDER BY id DESC')
  return rows || []
}
