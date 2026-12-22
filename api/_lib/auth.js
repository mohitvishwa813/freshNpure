// api/_lib/auth.js – JWT helpers for serverless functions
import { SignJWT, jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'change_this_secret_please_use_env'
)
const COOKIE_NAME = 'fnp_token'
const MAX_AGE = 60 * 60 * 24 * 7 // 7 days

/** Sign a JWT with user payload */
export async function signToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET)
}

/** Verify a JWT — returns payload or null */
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, SECRET)
    return payload
  } catch {
    return null
  }
}

/** Parse cookie header → object */
export function parseCookies(cookieHeader = '') {
  return Object.fromEntries(
    cookieHeader.split(';')
      .map(c => c.trim().split('='))
      .filter(p => p.length === 2)
      .map(([k, v]) => [k.trim(), decodeURIComponent(v.trim())])
  )
}

/** Build a Set-Cookie string for the JWT */
export function buildSetCookie(token) {
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax${
    process.env.NODE_ENV === 'production' ? '; Secure' : ''
  }`
}

/** Build a Set-Cookie that clears the token */
export function buildClearCookie() {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`
}

/** Middleware: extract and verify JWT from cookie — returns user or responds 401 */
export async function requireAuth(req, res) {
  const cookies = parseCookies(req.headers.cookie)
  const user = await verifyToken(cookies[COOKIE_NAME] || '')
  if (!user) {
    res.status(401).json({ error: 'Not authenticated' })
    return null
  }
  return user
}

/** Middleware: require admin role */
export async function requireAdmin(req, res) {
  const user = await requireAuth(req, res)
  if (!user) return null
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden' })
    return null
  }
  return user
}

export { COOKIE_NAME }
