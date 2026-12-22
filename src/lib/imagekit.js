// src/lib/imagekit.js
// ImageKit URL builder + browser upload helper

const urlEndpoint = import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT
const publicKey   = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY

/**
 * Build an optimised ImageKit URL with transformations
 * @param {string} src  – raw ImageKit URL or path
 * @param {{ w?: number, h?: number, q?: number, f?: string }} opts
 */
export function ikUrl(src, { w, h, q = 80, f = 'auto' } = {}) {
  if (!src) return ''
  // If already a full URL from ImageKit, append transforms
  const transforms = []
  if (w) transforms.push(`w-${w}`)
  if (h) transforms.push(`h-${h}`)
  transforms.push(`q-${q}`)
  transforms.push(`f-${f}`)
  const tr = transforms.join(',')
  // If it's an external public web URL (e.g. Unsplash, Cloudinary, etc.) that isn't ImageKit, return as-is
  if (src.startsWith('http://') || src.startsWith('https://')) {
    if (!src.startsWith('https://ik.imagekit.io')) {
      return src
    }
    const url = new URL(src)
    url.searchParams.set('tr', tr)
    return url.toString()
  }
  // Otherwise build from endpoint
  const path = src.startsWith('/') ? src : `/${src}`
  return `${urlEndpoint}${path}?tr=${tr}`
}

/**
 * Upload a file to ImageKit directly from the browser
 * (fetches auth params from /api/imagekit-auth first)
 * @param {File} file
 * @param {string} folder  – e.g. 'products' | 'hero'
 * @returns {{ url: string, fileId: string }}
 */
export async function uploadToImageKit(file, folder = 'products') {
  // 1. Get signature from our serverless function
  const authRes = await fetch('/api/imagekit-auth', { credentials: 'include' })
  if (!authRes.ok) throw new Error('Failed to get ImageKit auth')
  const { token, expire, signature } = await authRes.json()

  // 2. Upload directly to ImageKit
  const formData = new FormData()
  formData.append('file', file)
  formData.append('fileName', file.name)
  formData.append('folder', folder)
  formData.append('publicKey', publicKey)
  formData.append('signature', signature)
  formData.append('expire', expire)
  formData.append('token', token)

  const uploadRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: formData,
  })
  if (!uploadRes.ok) {
    const err = await uploadRes.json()
    throw new Error(err.message || 'ImageKit upload failed')
  }
  const data = await uploadRes.json()
  return { url: data.url, fileId: data.fileId }
}
