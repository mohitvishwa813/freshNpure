// src/pages/ProductDetails.jsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProductBySlug, getRelatedProducts } from '../services/products'
import { ikUrl } from '../lib/imagekit'
import { buildWhatsAppLink } from '../utils/whatsapp'
import { useAuth } from '../context/AuthContext'
import ProductCard from '../components/product/ProductCard'

function SkeletonDetail() {
  return (
    <div className="container-main py-10 pt-28 animate-pulse">
      <div className="skeleton h-4 w-48 rounded mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-4">
          <div className="skeleton aspect-square rounded-2xl" />
          <div className="grid grid-cols-4 gap-3">
            {[1,2,3,4].map(i => <div key={i} className="skeleton aspect-square rounded-xl" />)}
          </div>
        </div>
        <div className="space-y-4 py-4">
          <div className="skeleton h-4 w-24 rounded-full" />
          <div className="skeleton h-10 w-4/5 rounded-xl" />
          <div className="skeleton h-8 w-28 rounded-xl" />
          <div className="skeleton h-20 rounded-xl" />
          <div className="skeleton h-12 w-48 rounded-xl mt-6" />
        </div>
      </div>
    </div>
  )
}

export default function ProductDetails({ settings }) {
  const { slug } = useParams()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setActiveImg(0)
    getProductBySlug(slug)
      .then(async p => {
        if (!p) { setError('Product not found'); return }
        setProduct(p)
        document.title = `${p.name} | ${settings?.brand_name || 'Fresh & Pure'}`
        const rel = await getRelatedProducts(p.category_id, p.id)
        setRelated(rel)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <SkeletonDetail />

  if (error || !product) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 pt-20">
      <p className="text-gray-500 text-lg">{error || 'Product not found'}</p>
      <Link to="/" className="btn btn-primary">← Back to Products</Link>
    </div>
  )

  const images = product.images?.length
    ? product.images
    : [{ url: `https://placehold.co/600x600/e8f5e9/1a3c2b?text=${encodeURIComponent(product.name)}`, file_id: 'placeholder' }]

  const waLink = settings?.whatsapp && settings.whatsapp !== '91XXXXXXXXXX'
    ? buildWhatsAppLink({ number: settings.whatsapp, product, customerName: user?.name })
    : null

  const benefits = Array.isArray(product.benefits)
    ? product.benefits
    : (typeof product.benefits === 'string' ? JSON.parse(product.benefits || '[]') : [])

  return (
    <main className="min-h-screen bg-brand-cream pt-20">
      <div className="container-main py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
          <Link to="/" className="hover:text-brand-green-700 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/#products" className="hover:text-brand-green-700 transition-colors">Products</Link>
          <span>/</span>
          {product.category_name && (
            <>
              <span className="hover:text-brand-green-700">{product.category_name}</span>
              <span>/</span>
            </>
          )}
          <span className="text-gray-700 font-medium">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main image */}
            <div className="img-zoom-container aspect-square rounded-2xl overflow-hidden bg-white shadow-card">
              <img
                src={ikUrl(images[activeImg]?.url, { w: 600, h: 600, q: 85 })}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.src = `https://placehold.co/600x600/e8f5e9/1a3c2b?text=${encodeURIComponent(product.name)}` }}
              />
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                      i === activeImg ? 'border-brand-green-600 shadow-green' : 'border-gray-200 hover:border-gray-400'
                    }`}>
                    <img src={ikUrl(img.url, { w: 120, h: 120 })} alt={`View ${i + 1}`}
                      className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="space-y-5 py-2">
            <div>
              <span className="text-brand-green-600 text-sm font-semibold">{product.category_name}</span>
              <h1 className="font-heading text-3xl md:text-4xl font-bold text-deep-green mt-1 leading-tight">
                {product.name}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-brand-green-800">₹{product.price}</span>
              <span className="text-gray-400 text-sm">/ {product.size}</span>
              {product.in_stock === 1
                ? <span className="badge-green">✓ In Stock</span>
                : <span className="badge-red">Out of Stock</span>
              }
            </div>

            {product.short_description && (
              <p className="text-gray-600 text-base leading-relaxed border-l-4 border-brand-green-200 pl-4">
                {product.short_description}
              </p>
            )}

            {/* Buy Now CTA */}
            <div className="flex flex-wrap gap-3 py-2">
              {waLink ? (
                <a href={waLink} target="_blank" rel="noopener noreferrer"
                  className="btn btn-gold btn-lg gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Buy Now on WhatsApp
                </a>
              ) : (
                <div className="px-4 py-2 bg-gray-100 rounded-xl text-sm text-gray-500">
                  WhatsApp ordering coming soon
                </div>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h2 className="font-heading font-semibold text-lg text-deep-green mb-2">About this Oil</h2>
                <p className="text-gray-600 text-sm leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Benefits */}
            {benefits.length > 0 && (
              <div>
                <h2 className="font-heading font-semibold text-lg text-deep-green mb-3">Key Benefits</h2>
                <ul className="space-y-2">
                  {benefits.map((b, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                      <span className="w-5 h-5 rounded-full bg-brand-green-100 text-brand-green-700
                                       flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold">✓</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="font-heading text-2xl font-bold text-deep-green mb-6">You Might Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
