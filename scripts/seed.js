// scripts/seed.js – populate initial data
// Usage: node scripts/seed.js
import 'dotenv/config'
import { createClient } from '@libsql/client'
import bcrypt from 'bcryptjs'

const db = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_WRITE_TOKEN,
})

// ─── Admin user ──────────────────────────────────────────────
const adminEmail = process.env.ADMIN_EMAIL || 'admin@freshpure.in'
const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@1234'
const hash = await bcrypt.hash(adminPassword, 12)

await db.execute({
  sql: `INSERT OR IGNORE INTO users (name, email, password_hash, role)
        VALUES ('Admin', ?, ?, 'admin')`,
  args: [adminEmail, hash],
})
console.log('✅ Admin user seeded.')

// ─── Categories ───────────────────────────────────────────────
const categories = [
  { name: 'Mustard Oil',    slug: 'mustard-oil'    },
  { name: 'Groundnut Oil',  slug: 'groundnut-oil'  },
  { name: 'Sunflower Oil',  slug: 'sunflower-oil'  },
  { name: 'Specialty Oils', slug: 'specialty-oils' },
]
for (const cat of categories) {
  await db.execute({
    sql: `INSERT OR IGNORE INTO categories (name, slug) VALUES (?, ?)`,
    args: [cat.name, cat.slug],
  })
}
console.log('✅ Categories seeded.')

// ─── Products ─────────────────────────────────────────────────
const { rows: cats } = await db.execute('SELECT id, slug FROM categories')
const catMap = Object.fromEntries(cats.map(c => [c.slug, c.id]))

const products = [
  {
    slug: 'kachi-ghani-mustard-oil-1l',
    name: 'Kachi Ghani Mustard Oil',
    category: 'mustard-oil',
    price: 249,
    size: '1 Litre',
    short_description: 'Cold-pressed mustard oil with strong, pungent aroma. Rich in omega-3 and monounsaturated fats.',
    description: 'Our Kachi Ghani Mustard Oil is extracted through a traditional cold-press method that preserves all natural nutrients, antioxidants, and the characteristic bold flavour of mustard seeds. Perfect for Indian cooking, pickling, and hair care.',
    benefits: JSON.stringify(['Rich in omega-3 fatty acids','High smoke point, ideal for deep frying','Antimicrobial properties','Boosts heart health','Traditional cold-pressed process']),
    is_featured: 1,
  },
  {
    slug: 'groundnut-oil-1l',
    name: 'Cold-Pressed Groundnut Oil',
    category: 'groundnut-oil',
    price: 299,
    size: '1 Litre',
    short_description: 'Naturally filtered groundnut oil packed with Vitamin E and healthy fats.',
    description: 'Extracted from premium quality groundnuts using cold-press technology. Our groundnut oil retains its natural golden colour and mild, nutty flavour. Ideal for sautéing, stir-frying, and as a base for salad dressings.',
    benefits: JSON.stringify(['High Vitamin E content','Great for frying and sautéing','Heart-friendly monounsaturated fats','Natural golden colour and aroma','Chemical-free extraction']),
    is_featured: 1,
  },
  {
    slug: 'sunflower-oil-1l',
    name: 'Pure Sunflower Oil',
    category: 'sunflower-oil',
    price: 199,
    size: '1 Litre',
    short_description: 'Light, mild-flavoured sunflower oil. Ideal for daily cooking and baking.',
    description: 'Pressed from premium sunflower seeds, our sunflower oil is light in texture and mild in flavour, making it the perfect everyday cooking oil. Its high smoke point makes it excellent for deep frying.',
    benefits: JSON.stringify(['High in Vitamin E','Light and neutral flavour','Ideal for baking','Low in saturated fats','Supports skin health']),
    is_featured: 1,
  },
  {
    slug: 'virgin-coconut-oil-500ml',
    name: 'Virgin Coconut Oil',
    category: 'specialty-oils',
    price: 449,
    size: '500 ml',
    short_description: 'Pure virgin coconut oil. Great for cooking, hair, and skin care.',
    description: 'Our Virgin Coconut Oil is extracted from fresh coconut meat without any chemicals. It retains the natural coconut aroma and is loaded with lauric acid, making it a superfood for cooking, hair treatment, and skincare.',
    benefits: JSON.stringify(['Contains lauric acid','Boosts immunity','Great for hair and skin','Suitable for cooking at medium heat','Unrefined and chemical-free']),
    is_featured: 1,
  },
  {
    slug: 'extra-virgin-olive-oil-500ml',
    name: 'Extra Virgin Olive Oil',
    category: 'specialty-oils',
    price: 699,
    size: '500 ml',
    short_description: 'Imported extra-virgin olive oil. Perfect for salads, dips, and low-heat cooking.',
    description: 'Cold-extracted from hand-picked olives at peak ripeness. Our EVOO has a rich, fruity flavour with a slight peppery finish — the hallmark of true extra-virgin quality. Best used cold or at low heat.',
    benefits: JSON.stringify(['High in antioxidants','Rich in heart-healthy oleic acid','Anti-inflammatory properties','Superior flavour and aroma','Authentic cold extraction']),
    is_featured: 0,
  },
  {
    slug: 'sesame-oil-500ml',
    name: 'Cold-Pressed Sesame Oil',
    category: 'specialty-oils',
    price: 399,
    size: '500 ml',
    short_description: 'Nutty, aromatic sesame oil cold-pressed from premium sesame seeds.',
    description: 'Extracted from golden sesame seeds, our cold-pressed sesame oil has a deep, rich aroma and nutty flavour. It\'s a staple in South Indian cuisine and Ayurvedic treatments.',
    benefits: JSON.stringify(['Rich in sesamol antioxidant','Good source of zinc and copper','Supports bone health','Traditional Ayurvedic uses','Premium cold-pressed quality']),
    is_featured: 0,
  },
]

for (const p of products) {
  await db.execute({
    sql: `INSERT OR IGNORE INTO products
          (slug, name, category_id, price, size, short_description, description, benefits, is_featured)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [p.slug, p.name, catMap[p.category], p.price, p.size,
           p.short_description, p.description, p.benefits, p.is_featured],
  })
}
console.log('✅ Products seeded.')

// ─── Hero slides ──────────────────────────────────────────────
const heroSlides = [
  {
    heading: 'Pure. Natural. Nourishing.',
    subheading: 'Cold-pressed oils that keep the goodness in. No chemicals, no compromise.',
    button_text: 'Shop Now',
    button_link: '/#products',
    image_url: 'https://ik.imagekit.io/demo/img/image10.jpeg',
    file_id: 'demo-hero-1',
    position: 0,
  },
  {
    heading: 'From Farm to Your Kitchen',
    subheading: 'Traceable, trusted, and traditionally pressed — because your family deserves the best.',
    button_text: 'Explore Oils',
    button_link: '/#products',
    image_url: 'https://ik.imagekit.io/demo/img/image4.jpeg',
    file_id: 'demo-hero-2',
    position: 1,
  },
]
for (const slide of heroSlides) {
  await db.execute({
    sql: `INSERT OR IGNORE INTO hero_slides
          (heading, subheading, button_text, button_link, image_url, file_id, position)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [slide.heading, slide.subheading, slide.button_text,
           slide.button_link, slide.image_url, slide.file_id, slide.position],
  })
}
console.log('✅ Hero slides seeded.')

// ─── Site settings ────────────────────────────────────────────
const settings = {
  brand_name:   'Fresh and Pure',
  tagline:      'Cold-Pressed Goodness, Every Drop',
  whatsapp:     '91XXXXXXXXXX',
  email:        'hello@freshandpure.in',
  address:      '123, Oil Mill Road, Rajkot, Gujarat 360001',
  instagram:    'https://instagram.com/freshandpure',
  facebook:     'https://facebook.com/freshandpure',
  youtube:      '',
}
for (const [key, value] of Object.entries(settings)) {
  await db.execute({
    sql: `INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)`,
    args: [key, value],
  })
}
console.log('✅ Site settings seeded.')
console.log('\n🎉 Database seeded successfully!')
console.log(`   Admin email: ${adminEmail}`)
