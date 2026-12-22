# Fresh and Pure 🌿

Premium edible oil brand website — React (Vite) + Tailwind + Turso (libSQL) + ImageKit, deployed on Vercel with serverless functions. Orders go through WhatsApp only; no cart or checkout.

---

## Architecture Overview

```
fresh-and-pure/
├── api/                        ← Vercel serverless functions (hold all secrets)
│   ├── auth/login.js           ← POST: login → httpOnly JWT cookie
│   ├── auth/register.js        ← POST: register → httpOnly JWT cookie
│   ├── auth/me.js              ← GET:  current user from cookie
│   ├── auth/logout.js          ← POST: clear cookie
│   ├── auth/update-profile.js  ← PATCH: update name/phone/password
│   ├── imagekit-auth.js        ← GET:  ImageKit upload signature (admin only)
│   ├── admin/products.js       ← CRUD: products + images
│   ├── admin/categories.js     ← CRUD: categories
│   ├── admin/hero.js           ← CRUD: hero slides
│   ├── admin/settings.js       ← GET/PATCH: site settings
│   ├── admin/customers.js      ← GET: customer list (read-only)
│   └── _lib/
│       ├── db.js               ← Turso WRITE client (server-only)
│       └── auth.js             ← JWT helpers
├── src/
│   ├── lib/
│   │   ├── turso.js            ← READ-ONLY Turso client (safe in React)
│   │   └── imagekit.js         ← URL builder + browser upload helper
│   ├── services/               ← Public read queries (products, hero, settings)
│   ├── context/AuthContext.jsx ← Session management
│   ├── components/             ← Layout, home, product, admin, UI
│   ├── pages/                  ← All pages
│   └── routes/                 ← ProtectedRoute, AdminRoute
├── scripts/
│   ├── run-schema.js           ← Creates all DB tables
│   └── seed.js                 ← Seeds initial data
├── schema.sql                  ← Full database schema
├── vercel.json                 ← Routing + function config
└── .env.example                ← All required env vars
```

---

## Quick Start

### 1. Clone and install
```bash
git clone <your-repo>
cd fresh-and-pure
npm install
```

### 2. Create Turso database
```bash
# Install Turso CLI
npm install -g turso

# Login
turso auth login

# Create database
turso db create fresh-and-pure

# Get connection URL
turso db show fresh-and-pure --url

# Create write token (for API functions and scripts)
turso db tokens create fresh-and-pure

# Create read-only token (safe to use in React frontend)
turso db tokens create fresh-and-pure --read-only
```

### 3. Create ImageKit account
1. Go to [imagekit.io](https://imagekit.io) and sign up (free tier works).
2. Copy your **URL Endpoint**, **Public Key**, and **Private Key** from the dashboard.

### 4. Set up environment variables
```bash
cp .env.example .env
```

Fill in `.env`:
```
# === VITE PUBLIC (safe to expose) ===
VITE_TURSO_URL=libsql://your-db.turso.io
VITE_TURSO_READ_TOKEN=your_read_only_token
VITE_IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id
VITE_IMAGEKIT_PUBLIC_KEY=public_xxxxxxxxxxxx

# === SERVER-ONLY (never expose to browser) ===
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_WRITE_TOKEN=your_read_write_token
IMAGEKIT_PRIVATE_KEY=private_xxxxxxxxxxxx
JWT_SECRET=a_very_long_random_secret_min_32_chars

# === SEED SCRIPT ONLY ===
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=your_secure_password
```

> **⚠️ Rule:** Only `VITE_*` variables are embedded in the browser bundle. Never add the write token or private key with a `VITE_` prefix.

### 5. Run schema and seed
```bash
node scripts/run-schema.js   # Creates all tables
node scripts/seed.js          # Seeds admin, categories, products, hero, settings
```

### 6. Run locally with Vercel Dev
```bash
# Install Vercel CLI
npm install -g vercel

# Run (reads .env automatically for serverless functions)
npm run dev
```

Open `http://localhost:3000`

---

## Deployment to Vercel

### Method 1: Vercel CLI
```bash
vercel --prod
```

### Method 2: GitHub + Vercel Dashboard
1. Push to GitHub.
2. Import the repo on [vercel.com](https://vercel.com).
3. Add all env vars in Vercel Dashboard → Settings → Environment Variables.
4. Deploy.

> **Note:** Only add `VITE_*` variables as Public. Add server-only variables (`TURSO_WRITE_TOKEN`, `IMAGEKIT_PRIVATE_KEY`, `JWT_SECRET`) as Sensitive (they will not be exposed to the browser).

---

## Admin Panel

After deployment, log in as admin:

1. Go to `/login`
2. Enter `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env`
3. You'll be redirected to the home page. Click **Admin Panel** in the user dropdown.

### What you can manage:
| Section | What you can do |
|---|---|
| **Dashboard** | Overview stats |
| **Products** | Add/edit/delete products, toggle featured/active/stock, upload up to 5 images each |
| **Categories** | Add/rename/delete oil categories |
| **Hero Section** | Add/edit/delete hero carousel slides with uploaded images |
| **Site Settings** | Brand name, tagline, WhatsApp number, email, address, social links |
| **Customers** | View registered customers (read-only) |

---

## How WhatsApp Ordering Works

1. Customer clicks **"Buy Now on WhatsApp"** on a product page.
2. A pre-filled WhatsApp message is composed with the product name, size, and price.
3. Customer sends it to your number.
4. You receive the order on WhatsApp and fulfil it manually.

Set your WhatsApp number in **Admin → Site Settings → WhatsApp Number**.  
Format: country code + number, no `+`. Example: `919876543210`

---

## Database Schema

| Table | Purpose |
|---|---|
| `users` | Admin + customer accounts (never exposes `password_hash` to client) |
| `categories` | Oil categories (Mustard, Groundnut, etc.) |
| `products` | Products with price, size, description, benefits |
| `product_images` | Multiple images per product (stored in ImageKit) |
| `hero_slides` | Home page hero carousel slides |
| `site_settings` | Key-value brand configuration |

---

## Security Notes

- The browser only ever uses the **read-only** Turso token — it can only SELECT public data.
- All writes happen through `/api/*` serverless functions that verify the JWT cookie first.
- Passwords are hashed with **bcrypt** (12 rounds). `password_hash` is never selected in any client-side query.
- JWT is stored in an **httpOnly cookie** — not accessible via JavaScript/DevTools.
- ImageKit uploads use a **server-generated signature** so the private key never reaches the browser.
- Admin functions check `role === 'admin'` from the verified JWT before any operation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS 3 |
| Routing | React Router v6 |
| Database | Turso (libSQL) — read-only in React, write-only in API |
| Images | ImageKit (CDN + transforms) |
| Auth | JWT in httpOnly cookie via `jose` |
| Validation | Zod (server-side) |
| Deployment | Vercel (free tier) |
