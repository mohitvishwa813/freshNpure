// src/pages/admin/Hero.jsx – manage hero slides
import { useEffect, useState } from 'react'
import { useToast } from '../../components/ui/Toast'
import ImageUploader from '../../components/admin/ImageUploader'
import { ikUrl } from '../../lib/imagekit'

import {
  getAdminHeroSlides,
  saveAdminHeroSlide,
  deleteAdminHeroSlide,
  toggleHeroSlideActive,
} from '../../services/admin'

const emptyForm = {
  heading: '', subheading: '', button_text: 'Shop Now', button_link: '/#products',
  image_url: '', file_id: '', position: 0, is_active: true,
  _imageObj: null, // for the uploader
}

export default function AdminHero() {
  const toast = useToast()
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = () => {
    getAdminHeroSlides()
      .then(setSlides)
      .catch(err => toast.error('Failed to load slides'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const openAdd = () => {
    setEditId(null)
    setForm({ ...emptyForm, position: slides.length })
    setShowForm(true)
  }

  const openEdit = (s) => {
    setEditId(s.id)
    setForm({
      heading: s.heading, subheading: s.subheading || '',
      button_text: s.button_text || '', button_link: s.button_link || '',
      image_url: s.image_url, file_id: s.file_id || '',
      position: s.position, is_active: s.is_active === 1,
      _imageObj: s.image_url ? [{ url: s.image_url, file_id: s.file_id || 'existing', position: 0 }] : [],
    })
    setShowForm(true)
  }

  const handleImgChange = (imgs) => {
    const img = imgs[0]
    setForm(p => ({
      ...p,
      _imageObj: imgs,
      image_url: img?.url || p.image_url,
      file_id: img?.file_id || p.file_id,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.image_url) { toast.error('Please upload an image'); return }
    setSaving(true)
    const body = { ...form }
    delete body._imageObj
    body.is_active = form.is_active
    body.position = parseInt(form.position)
    try {
      await saveAdminHeroSlide(body, editId)
      toast.success(editId ? 'Slide updated!' : 'Slide added!')
      setShowForm(false)
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this slide?')) return
    try {
      await deleteAdminHeroSlide(id)
      toast.success('Deleted.')
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const toggleActive = async (s) => {
    try {
      await toggleHeroSlideActive(s.id, s.is_active === 1)
      load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-gray-900">Hero Section</h1>
          <p className="text-gray-500 text-sm">{slides.length} slides</p>
        </div>
        <button onClick={openAdd} className="btn btn-primary btn-sm">+ Add Slide</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2].map(i => <div key={i} className="skeleton h-48 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {slides.map(s => (
            <div key={s.id} className="card overflow-hidden">
              <div className="relative aspect-video bg-gray-100">
                <img src={ikUrl(s.image_url, { w: 600, h: 340 })} alt={s.heading}
                  className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white font-heading font-bold text-base">{s.heading}</p>
                  {s.subheading && <p className="text-white/70 text-xs mt-0.5 line-clamp-1">{s.subheading}</p>}
                </div>
                <div className="absolute top-2 right-2">
                  <button onClick={() => toggleActive(s)}
                    className={`badge text-[10px] cursor-pointer ${s.is_active === 1 ? 'badge-green' : 'badge-gray'}`}>
                    {s.is_active === 1 ? 'Active' : 'Hidden'}
                  </button>
                </div>
              </div>
              <div className="p-3 flex items-center justify-between">
                <div className="text-xs text-gray-400">Position: {s.position}</div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)} className="btn btn-ghost btn-sm py-1 px-2 text-xs">Edit</button>
                  <button onClick={() => handleDelete(s.id)} className="btn btn-danger btn-sm py-1 px-2 text-xs">Del</button>
                </div>
              </div>
            </div>
          ))}
          {slides.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">No slides yet.</div>
          )}
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl my-8">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-heading font-bold text-xl">{editId ? 'Edit Slide' : 'Add Slide'}</h2>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-500">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="input-label">Heading *</label>
                <input required value={form.heading} onChange={e => setForm(p => ({ ...p, heading: e.target.value }))} className="input" />
              </div>
              <div>
                <label className="input-label">Subheading</label>
                <textarea rows={2} value={form.subheading} onChange={e => setForm(p => ({ ...p, subheading: e.target.value }))} className="input resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="input-label">Button Text</label>
                  <input value={form.button_text} onChange={e => setForm(p => ({ ...p, button_text: e.target.value }))} className="input" />
                </div>
                <div>
                  <label className="input-label">Button Link</label>
                  <input value={form.button_link} onChange={e => setForm(p => ({ ...p, button_link: e.target.value }))} className="input" />
                </div>
                <div>
                  <label className="input-label">Position</label>
                  <input type="number" min="0" value={form.position} onChange={e => setForm(p => ({ ...p, position: e.target.value }))} className="input" />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_active} onChange={e => setForm(p => ({ ...p, is_active: e.target.checked }))}
                      className="w-4 h-4 rounded accent-brand-green-600" />
                    <span className="text-sm font-medium text-gray-700">Active</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="input-label">Hero Image</label>
                <ImageUploader
                  images={form._imageObj || (form.image_url ? [{ url: form.image_url, file_id: form.file_id || 'existing', position: 0 }] : [])}
                  onChange={handleImgChange}
                  maxImages={1}
                  folder="hero"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary">
                  {saving ? 'Saving…' : editId ? 'Update' : 'Add Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
