import { useEffect, useState } from 'react'
import { useToast } from '../../components/ui/Toast'
import { getAdminCategories, saveAdminCategory, deleteAdminCategory } from '../../services/admin'

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function AdminCategories() {
  const toast = useToast()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', slug: '' })
  const [editId, setEditId] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = () => {
    getAdminCategories()
      .then(setCategories)
      .catch(err => toast.error('Error loading categories'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openEdit = (cat) => {
    setEditId(cat.id)
    setForm({ name: cat.name, slug: cat.slug })
  }
  const reset = () => { setEditId(null); setForm({ name: '', slug: '' }) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveAdminCategory(form, editId)
      toast.success(editId ? 'Category updated!' : 'Category added!')
      reset()
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? Products in it will become uncategorized.')) return
    try {
      await deleteAdminCategory(id)
      toast.success('Deleted.')
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-bold text-gray-900">Categories</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="card p-6">
          <h2 className="font-heading font-semibold text-lg text-gray-900 mb-4">
            {editId ? 'Edit Category' : 'Add Category'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label">Name *</label>
              <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value, slug: editId ? p.slug : slugify(e.target.value) }))}
                placeholder="Mustard Oil" className="input" />
            </div>
            <div>
              <label className="input-label">Slug *</label>
              <input required value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value }))}
                placeholder="mustard-oil" className="input font-mono text-xs" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                {saving ? 'Saving…' : editId ? 'Update' : 'Add Category'}
              </button>
              {editId && <button type="button" onClick={reset} className="btn btn-ghost btn-sm">Cancel</button>}
            </div>
          </form>
        </div>

        {/* List */}
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <p className="font-semibold text-gray-900">{categories.length} Categories</p>
          </div>
          {loading ? (
            <div className="p-4 space-y-3">
              {[1,2,3].map(i => <div key={i} className="skeleton h-10 rounded-xl" />)}
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {categories.map(cat => (
                <li key={cat.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{cat.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{cat.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(cat)} className="btn btn-ghost btn-sm py-1 px-2 text-xs">Edit</button>
                    <button onClick={() => handleDelete(cat.id)} className="btn btn-danger btn-sm py-1 px-2 text-xs">Del</button>
                  </div>
                </li>
              ))}
              {categories.length === 0 && (
                <li className="px-5 py-8 text-center text-gray-400 text-sm">No categories yet.</li>
              )}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
