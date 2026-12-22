// api/imagekit-auth.js – GET /api/imagekit-auth
// Returns ImageKit upload auth params (signature, token, expire) for admin only
import ImageKit from 'imagekit'
import { requireAdmin } from './_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()
  const user = await requireAdmin(req, res)
  if (!user) return

  const imagekit = new ImageKit({
    publicKey:   process.env.VITE_IMAGEKIT_PUBLIC_KEY,
    privateKey:  process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.VITE_IMAGEKIT_URL_ENDPOINT,
  })

  const authParams = imagekit.getAuthenticationParameters()
  res.json(authParams)
}
