// src/services/settings.js – public read for site settings
import { db } from '../lib/turso'

export async function getSettings() {
  const { rows } = await db.execute('SELECT key, value FROM site_settings')
  return Object.fromEntries(rows.map(r => [r.key, r.value]))
}

export async function getCategories() {
  const { rows } = await db.execute('SELECT id, name, slug FROM categories ORDER BY name ASC')
  return rows
}
