import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminProducts, getAdminCategories, getAdminCustomers } from '../../services/admin'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getAdminProducts(),
      getAdminCategories(),
      getAdminCustomers(),
    ]).then(([products, categories, customers]) => {
      setStats({
        products: products.length,
        categories: categories.length,
        customers: customers.length,
        outOfStock: products.filter(p => p.in_stock === 0).length,
        featured: products.filter(p => p.is_featured === 1).length,
        inactive: products.filter(p => p.is_active === 0).length,
      })
    }).catch((err) => {
      console.error('Error loading dashboard stats:', err)
    }).finally(() => setLoading(false))
  }, [])

  const statCards = stats ? [
    { label: 'Total Products',  value: stats.products,    icon: '🛢️', color: 'bg-brand-green-50 text-brand-green-700', link: '/admin/products' },
    { label: 'Categories',      value: stats.categories,  icon: '📁', color: 'bg-blue-50 text-blue-700', link: '/admin/categories' },
    { label: 'Customers',       value: stats.customers,   icon: '👥', color: 'bg-purple-50 text-purple-700', link: '/admin/customers' },
    { label: 'Out of Stock',    value: stats.outOfStock,  icon: '⚠️', color: 'bg-red-50 text-red-700', link: '/admin/products' },
    { label: 'Featured',        value: stats.featured,    icon: '⭐', color: 'bg-brand-gold-50 text-brand-gold-700', link: '/admin/products' },
    { label: 'Inactive',        value: stats.inactive,    icon: '🔴', color: 'bg-gray-50 text-gray-600', link: '/admin/products' },
  ] : []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back! Here's your store at a glance.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {statCards.map(s => (
            <Link key={s.label} to={s.link}
              className="card p-5 hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 group">
              <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center text-xl mb-3`}>
                {s.icon}
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-1">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </Link>
          ))}
        </div>
      )}

      {/* Quick actions */}
      <div className="card p-6">
        <h2 className="font-heading font-semibold text-lg text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/products" className="btn btn-primary btn-sm">+ Add Product</Link>
          <Link to="/admin/hero" className="btn btn-outline btn-sm">Manage Hero</Link>
          <Link to="/admin/settings" className="btn btn-outline btn-sm">Site Settings</Link>
          <Link to="/" target="_blank" className="btn btn-ghost btn-sm">View Site ↗</Link>
        </div>
      </div>
    </div>
  )
}
