// src/components/admin/ImageUploader.jsx
// Multi-image uploader with reorder, delete, and set-as-main
import { useState, useRef } from 'react'
import { uploadToImageKit } from '../../lib/imagekit'
import { ikUrl } from '../../lib/imagekit'

export default function ImageUploader({ images = [], onChange, maxImages = 5, folder = 'products' }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef()

  const handleFiles = async (files) => {
    setError(null)
    const remaining = maxImages - images.length
    const toUpload = Array.from(files).slice(0, remaining)
    if (!toUpload.length) return

    setUploading(true)
    try {
      const results = await Promise.all(toUpload.map(f => uploadToImageKit(f, folder)))
      const newImgs = results.map((r, i) => ({
        url: r.url, file_id: r.fileId, position: images.length + i,
      }))
      onChange([...images, ...newImgs])
    } catch (e) {
      setError(e.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  const removeImage = (idx) => {
    const updated = images.filter((_, i) => i !== idx)
      .map((img, i) => ({ ...img, position: i }))
    onChange(updated)
  }

  const moveImage = (from, to) => {
    if (to < 0 || to >= images.length) return
    const updated = [...images]
    ;[updated[from], updated[to]] = [updated[to], updated[from]]
    onChange(updated.map((img, i) => ({ ...img, position: i })))
  }

  return (
    <div className="space-y-3">
      {/* Image grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {images.map((img, i) => (
            <div key={img.file_id || i} className="relative group aspect-square rounded-xl overflow-hidden border-2
              border-gray-200 hover:border-brand-green-400 transition-colors">
              <img src={ikUrl(img.url, { w: 160, h: 160 })} alt={`Image ${i + 1}`}
                className="w-full h-full object-cover" />
              {/* Position badge */}
              {i === 0 && (
                <span className="absolute top-1 left-1 bg-brand-green-700 text-white text-[10px] px-1.5 py-0.5 rounded-md font-semibold">
                  Main
                </span>
              )}
              {/* Controls */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity
                              flex items-center justify-center gap-1.5">
                <button type="button" onClick={() => moveImage(i, i - 1)}
                  className="w-7 h-7 bg-white/20 hover:bg-white/40 rounded-lg text-white text-xs transition-colors"
                  title="Move left">◀</button>
                <button type="button" onClick={() => removeImage(i)}
                  className="w-7 h-7 bg-red-500/80 hover:bg-red-500 rounded-lg text-white text-sm transition-colors"
                  title="Remove">✕</button>
                <button type="button" onClick={() => moveImage(i, i + 1)}
                  className="w-7 h-7 bg-white/20 hover:bg-white/40 rounded-lg text-white text-xs transition-colors"
                  title="Move right">▶</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload zone */}
      {images.length < maxImages && (
        <div
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center cursor-pointer
                     hover:border-brand-green-400 hover:bg-brand-green-50/50 transition-all duration-200">
          <input ref={inputRef} type="file" multiple accept="image/*" className="hidden"
            onChange={e => handleFiles(e.target.files)} />
          {uploading ? (
            <div className="space-y-2">
              <div className="w-8 h-8 border-2 border-brand-green-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-gray-500">Uploading to ImageKit…</p>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mx-auto mb-2 text-xl">📷</div>
              <p className="text-sm font-medium text-gray-700">Drop images here or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">{maxImages - images.length} slot(s) remaining · Max 5MB each</p>
            </>
          )}
        </div>
      )}

      {/* Add via URL directly */}
      {images.length < maxImages && (
        <div className="flex gap-2">
          <input
            type="url"
            id="manual-img-url"
            placeholder="Or paste an image URL from the internet…"
            className="input text-xs flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                const url = e.target.value.trim()
                if (url) {
                  onChange([...images, { url, file_id: 'manual_' + Date.now(), position: images.length }])
                  e.target.value = ''
                }
              }
            }}
          />
          <button
            type="button"
            className="btn btn-outline btn-sm text-xs py-2"
            onClick={() => {
              const el = document.getElementById('manual-img-url')
              if (el && el.value.trim()) {
                onChange([...images, { url: el.value.trim(), file_id: 'manual_' + Date.now(), position: images.length }])
                el.value = ''
              }
            }}
          >
            Add URL
          </button>
        </div>
      )}

      {error && <p className="input-error">{error}</p>}
      <p className="text-xs text-gray-400">First image is used as the main image. Hover to reorder or remove.</p>
    </div>
  )
}
