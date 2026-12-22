// src/context/AuthContext.jsx
// Direct Turso DB authentication without any backend server
import { createContext, useContext, useEffect, useState } from 'react'
import bcrypt from 'bcryptjs'
import { db } from '../lib/turso'

const AuthContext = createContext(null)
const SESSION_KEY = 'fnp_user_session'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [loading, setLoading] = useState(true)

  // On mount, restore session from localStorage and verify against Turso
  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const stored = JSON.parse(raw)
      if (!stored?.id) {
        setUser(null)
        setLoading(false)
        return
      }

      db.execute({
        sql: 'SELECT id, name, email, phone, role FROM users WHERE id = ?',
        args: [stored.id],
      })
        .then(({ rows }) => {
          if (rows && rows.length > 0) {
            setUser(rows[0])
            localStorage.setItem(SESSION_KEY, JSON.stringify(rows[0]))
          } else {
            setUser(null)
            localStorage.removeItem(SESSION_KEY)
          }
        })
        .catch(() => {
          // If offline or network glitch, keep session
          setUser(stored)
        })
        .finally(() => setLoading(false))
    } catch {
      setUser(null)
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase()
    const { rows } = await db.execute({
      sql: 'SELECT id, name, email, phone, password_hash, role FROM users WHERE LOWER(email) = ?',
      args: [normalizedEmail],
    })

    console.log('Attempting login for:', normalizedEmail)
    if (!rows || rows.length === 0) {
      console.warn('User not found in Turso database:', normalizedEmail)
      throw new Error('User not found in database. Did you run the SQL insert?')
    }

    const found = rows[0]
    console.log('Found user in DB:', found.email, 'Role:', found.role)
    const valid = await bcrypt.compare(password, found.password_hash)
    if (!valid) {
      console.warn('Password mismatch with stored bcrypt hash')
      throw new Error('Incorrect password.')
    }

    const safeUser = {
      id: found.id,
      name: found.name,
      email: found.email,
      phone: found.phone,
      role: found.role,
    }

    setUser(safeUser)
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser))
    return safeUser
  }

  const register = async (name, email, phone, password) => {
    const normalizedEmail = email.trim().toLowerCase()
    
    // Check if email already exists
    const { rows: existing } = await db.execute({
      sql: 'SELECT id FROM users WHERE LOWER(email) = ?',
      args: [normalizedEmail],
    })

    if (existing && existing.length > 0) {
      throw new Error('An account with this email already exists.')
    }

    const hash = await bcrypt.hash(password, 10)
    const result = await db.execute({
      sql: 'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
      args: [name.trim(), normalizedEmail, phone?.trim() || null, hash, 'customer'],
    })

    const newId = Number(result.lastInsertRowid)
    const newUser = {
      id: newId,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || null,
      role: 'customer',
    }

    setUser(newUser)
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser))
    return newUser
  }

  const logout = async () => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  const updateProfile = async (updates) => {
    if (!user) throw new Error('Not logged in')

    let query = 'UPDATE users SET name = ?, phone = ?'
    const args = [updates.name || user.name, updates.phone !== undefined ? updates.phone : user.phone]

    if (updates.newPassword) {
      const hash = await bcrypt.hash(updates.newPassword, 10)
      query += ', password_hash = ?'
      args.push(hash)
    }

    query += ' WHERE id = ?'
    args.push(user.id)

    await db.execute({ sql: query, args })

    const updatedUser = {
      ...user,
      name: updates.name || user.name,
      phone: updates.phone !== undefined ? updates.phone : user.phone,
    }

    setUser(updatedUser)
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser))
    return updatedUser
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
