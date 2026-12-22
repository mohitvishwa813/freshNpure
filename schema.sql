-- Fresh and Pure – Database Schema
-- Run with: node scripts/run-schema.js

-- Users
CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  email      TEXT    NOT NULL UNIQUE,
  phone      TEXT,
  password_hash TEXT NOT NULL,
  role       TEXT    NOT NULL DEFAULT 'customer' CHECK (role IN ('admin','customer')),
  created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Categories
CREATE TABLE IF NOT EXISTS categories (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT    NOT NULL,
  slug TEXT    NOT NULL UNIQUE
);

-- Products
CREATE TABLE IF NOT EXISTS products (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  slug              TEXT    NOT NULL UNIQUE,
  name              TEXT    NOT NULL,
  category_id       INTEGER REFERENCES categories(id),
  price             REAL    NOT NULL,
  size              TEXT    NOT NULL,
  short_description TEXT,
  description       TEXT,
  benefits          TEXT,   -- JSON array
  in_stock          INTEGER NOT NULL DEFAULT 1,
  is_featured       INTEGER NOT NULL DEFAULT 0,
  is_active         INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  updated_at        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Product images
CREATE TABLE IF NOT EXISTS product_images (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url        TEXT    NOT NULL,
  file_id    TEXT    NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0
);

-- Hero slides
CREATE TABLE IF NOT EXISTS hero_slides (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  heading      TEXT    NOT NULL,
  subheading   TEXT,
  button_text  TEXT,
  button_link  TEXT,
  image_url    TEXT    NOT NULL,
  file_id      TEXT    NOT NULL DEFAULT '',
  position     INTEGER NOT NULL DEFAULT 0,
  is_active    INTEGER NOT NULL DEFAULT 1
);

-- Site settings (key-value)
CREATE TABLE IF NOT EXISTS site_settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT ''
);
