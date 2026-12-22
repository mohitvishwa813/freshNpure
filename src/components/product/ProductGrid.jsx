// src/components/product/ProductGrid.jsx
import { useState, useEffect } from 'react'
import { getProducts } from '../../services/products'
import { getCategories } from '../../services/settings'
import ProductCard from './ProductCard'

function SkeletonCard() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-square rounded-none" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-3 w-20 rounded-full" />
        <div className="skeleton h-5 w-3/4 rounded-lg" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-2/3 rounded" />
        <div className="flex justify-between mt-4">
          <div className="skeleton h-6 w-16 rounded" />
          <div className="skeleton h-7 w-16 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export default function ProductGrid() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCat, setActiveCat] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError(null)
    getProducts({ categorySlug: activeCat, search })
      .then(setProducts)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [activeCat, search])

  return (
    <section id="products" className="section bg-white">
      <div className="container-main">
        {/* Heading */}
        <div className="text-center mb-10">
          <p className="text-brand-green-600 font-semibold text-sm uppercase tracking-widest mb-2">Our Products</p>
          <h2 className="section-heading text-center mx-auto">Pure Oils for Every Kitchen</h2>
          <p className="section-subheading mx-auto text-center">Cold-pressed to preserve natural goodness. No additives, no compromise.</p>
        </div>

        {/* Search + Category filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1 max-w-sm">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="product-search"
              type="text"
              placeholder="Search oils..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCat(null)}
              className={`badge text-xs cursor-pointer transition-all ${
                !activeCat ? 'bg-brand-green-700 text-white' : 'badge-gray hover:bg-gray-200'
              }`}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat.id}
                onClick={() => setActiveCat(cat.slug === activeCat ? null : cat.slug)}
                className={`badge text-xs cursor-pointer transition-all ${
                  activeCat === cat.slug ? 'bg-brand-green-700 text-white' : 'badge-gray hover:bg-gray-200'
                }`}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {error ? (
          <div className="text-center py-16 text-red-500">{error}</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : products.length === 0
                ? <div className="col-span-full text-center py-16 text-gray-400">No products found.</div>
                : products.map(p => <ProductCard key={p.id} product={p} />)
            }
          </div>
        )}
      </div>
    </section>
  )
}
