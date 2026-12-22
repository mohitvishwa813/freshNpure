// src/lib/turso.js
import { createClient } from '@libsql/client/web'

const url = import.meta.env.VITE_TURSO_URL
const readToken = import.meta.env.VITE_TURSO_READ_TOKEN
const writeToken = import.meta.env.VITE_TURSO_WRITE_TOKEN || readToken

export const db = createClient({
  url,
  authToken: writeToken,
})
