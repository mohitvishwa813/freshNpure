// src/components/product/ProductCard.jsx
import { Link } from 'react-router-dom'
import { ikUrl } from '../../lib/imagekit'

export default function ProductCard({ product }) {
  const img = product.main_image
    ? ikUrl(product.main_image, { w: 400, h: 400, q: 80 })
    : `https://placehold.co/400x400/e8f5e9/1a3c2b?text=${encodeURIComponent(product.name)}`

  return (
    <Link to={`/product/${product.slug}`}
      className="card-hover group flex flex-col cursor-pointer">
      {/* Image */}
      <div className="img-zoom-container relative aspect-square bg-gray-50 rounded-t-2xl overflow-hidden">
        <img
          src={img}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover"
          onError={e => { e.target.src = `https://placehold.co/400x400/e8f5e9/1a3c2b?text=${encodeURIComponent(product.name)}` }}
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_featured === 1 && (
            <span className="badge-gold text-[10px]">⭐ Featured</span>
          )}
          {product.in_stock === 0 && (
            <span className="badge-red text-[10px]">Out of Stock</span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs font-medium text-brand-green-600 mb-1">
          {product.category_name}
        </span>
        <h3 className="font-heading font-semibold text-gray-900 text-base leading-snug mb-1
                       group-hover:text-brand-green-700 transition-colors">
          {product.name}
        </h3>
        <p className="text-xs text-gray-500 mb-3 line-clamp-2 flex-1">
          {product.short_description}
        </p>
        <div className="flex items-center justify-between mt-auto">
          <div>
            <span className="font-bold text-lg text-brand-green-800">₹{product.price}</span>
            <span className="text-xs text-gray-400 ml-1">/ {product.size}</span>
          </div>
          <span className="text-xs font-semibold text-brand-green-700 bg-brand-green-50
                           px-3 py-1 rounded-full group-hover:bg-brand-green-100 transition-colors">
            View →
          </span>
        </div>
      </div>
    </Link>
  )
}
