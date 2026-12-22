// src/pages/admin/Products.jsx – admin product management
import { useEffect, useState } from 'react'
import { useToast } from '../../components/ui/Toast'
import ImageUploader from '../../components/admin/ImageUploader'
import { getCategories } from '../../services/settings'
import {
  getAdminProducts,
  saveAdminProduct,
  deleteAdminProduct,
  toggleProductField,
} from '../../services/admin'

// Auto-generate slug from name
function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const emptyForm = {
  name: '', slug: '', category_id: '', price: '', size: '',
  short_description: '', description: '', benefits: '',
  in_stock: true, is_featured: false, is_active: true, images: [],
}

export default function AdminProducts() {
  const toast = useToast()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [pRes, cRes] = await Promise.all([
        getAdminProducts(),
        getCategories(),
      ])
      setProducts(pRes || [])
      setCategories(cRes || [])
    } catch (err) {
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setShowForm(true)
  }

  const openEdit = (p) => {
    setEditing(p.id)
    setForm({
      name: p.name, slug: p.slug, category_id: p.category_id || '',
      price: p.price, size: p.size,
      short_description: p.short_description || '',
      description: p.description || '',
      benefits: Array.isArray(p.benefits) ? p.benefits.join('\n') : '',
      in_stock: p.in_stock === 1, is_featured: p.is_featured === 1,
      is_active: p.is_active === 1,
      images: p.images || [],
    })
    setShowForm(true)
  }

  const closeForm = () => { setShowForm(false); setEditing(null) }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    const val = type === 'checkbox' ? checked : value
    setForm(prev => {
      const next = { ...prev, [name]: val }
      if (name === 'name' && !editing) next.slug = slugify(value)
      return next
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const body = {
        ...form,
        price: parseFloat(form.price),
        category_id: form.category_id ? parseInt(form.category_id) : null,
        benefits: form.benefits.split('\n').map(b => b.trim()).filter(Boolean),
      }
      await saveAdminProduct(body, editing)
      toast.success(editing ? 'Product updated!' : 'Product created!')
      closeForm()
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product and all its images? This cannot be undone.')) return
    setDeleting(id)
    try {
      await deleteAdminProduct(id)
      toast.success('Product deleted.')
      load()
    } catch {
      toast.error('Delete failed.')
    } finally {
      setDeleting(null)
    }
  }

  const toggleField = async (id, field, current) => {
    try {
      await toggleProductField(id, field, !current)
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.slug.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500 text-sm">{products.length} total products</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary btn-sm">+ Add Product</button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
          className="input pl-9 text-sm" />
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {['Product','Category','Price','Size','Stock','Featured','Active','Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="skeleton h-4 rounded" /></td>
                    ))}
                  </tr>
                ))
              : filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900 whitespace-nowrap">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.slug}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{p.category_name || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-brand-green-700">₹{p.price}</td>
                    <td className="px-4 py-3 text-gray-500">{p.size}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleField(p.id, 'in_stock', p.in_stock === 1)}
                        className={`badge cursor-pointer ${p.in_stock === 1 ? 'badge-green' : 'badge-red'}`}>
                        {p.in_stock === 1 ? 'In Stock' : 'Out'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleField(p.id, 'is_featured', p.is_featured === 1)}
                        className={`badge cursor-pointer ${p.is_featured === 1 ? 'badge-gold' : 'badge-gray'}`}>
                        {p.is_featured === 1 ? '⭐ Yes' : 'No'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggleField(p.id, 'is_active', p.is_active === 1)}
                        className={`badge cursor-pointer ${p.is_active === 1 ? 'badge-green' : 'badge-gray'}`}>
                        {p.is_active === 1 ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="btn btn-ghost btn-sm py-1 px-2 text-xs">Edit</button>
                        <button onClick={() => handleDelete(p.id)} disabled={deleting === p.id}
                          className="btn btn-danger btn-sm py-1 px-2 text-xs">
                          {deleting === p.id ? '…' : 'Del'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
            }
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-gray-400">No products found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl my-8">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-heading font-bold text-xl text-gray-900">
                {editing ? 'Edit Product' : 'Add Product'}
              </h2>
              <button onClick={closeForm} className="p-2 hover:bg-gray-100 rounded-xl text-gray-500">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Product Name *</label>
                  <input name="name" required value={form.name} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label className="input-label">Slug *</label>
                  <input name="slug" required value={form.slug} onChange={handleChange} className="input font-mono text-xs" />
                </div>
                <div>
                  <label className="input-label">Category *</label>
                  <select name="category_id" required value={form.category_id} onChange={handleChange} className="input">
                    <option value="">Select…</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="input-label">Price (₹) *</label>
                  <input name="price" type="number" required min="0" step="0.01" value={form.price} onChange={handleChange} className="input" />
                </div>
                <div>
                  <label className="input-label">Size *</label>
                  <input name="size" required placeholder="1 Litre" value={form.size} onChange={handleChange} className="input" />
                </div>
              </div>

              <div>
                <label className="input-label">Short Description</label>
                <textarea name="short_description" rows={2} value={form.short_description} onChange={handleChange} className="input resize-none" />
              </div>
              <div>
                <label className="input-label">Full Description</label>
                <textarea name="description" rows={3} value={form.description} onChange={handleChange} className="input resize-none" />
              </div>
              <div>
                <label className="input-label">Benefits (one per line)</label>
                <textarea name="benefits" rows={4} placeholder="Rich in omega-3&#10;High smoke point&#10;..." value={form.benefits} onChange={handleChange} className="input resize-none font-mono text-xs" />
              </div>

              <div className="flex flex-wrap gap-6">
                {[['in_stock','In Stock'],['is_featured','Featured'],['is_active','Active']].map(([field, label]) => (
                  <label key={field} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" name={field} checked={!!form[field]} onChange={handleChange}
                      className="w-4 h-4 rounded accent-brand-green-600" />
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </label>
                ))}
              </div>

              <div>
                <label className="input-label mb-3">Images (max 5)</label>
                <ImageUploader
                  images={form.images}
                  onChange={imgs => setForm(p => ({ ...p, images: imgs }))}
                  folder="products"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeForm} className="btn btn-ghost">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Saving…' : editing ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
