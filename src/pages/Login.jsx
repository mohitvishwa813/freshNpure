// src/pages/Login.jsx
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [isRegister, setIsRegister] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handle = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (isRegister) {
        await register(form.name, form.email, form.phone, form.password)
      } else {
        await login(form.email, form.password)
      }
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-green-900 via-deep-forest to-brand-green-800
                    flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-hero-pattern opacity-20 pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-brand-green-600 flex items-center justify-center shadow-xl">
              <span className="text-2xl">🌿</span>
            </div>
            <span className="font-heading font-bold text-2xl text-white">Fresh & Pure</span>
          </Link>
          <p className="text-brand-green-300 text-sm mt-1">Cold-Pressed Goodness, Every Drop</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {/* Tabs */}
          <div className="flex gap-2 bg-gray-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => { setIsRegister(false); setError(null) }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                !isRegister ? 'bg-white shadow text-brand-green-800' : 'text-gray-500 hover:text-gray-700'
              }`}>
              Login
            </button>
            <button
              onClick={() => { setIsRegister(true); setError(null) }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                isRegister ? 'bg-white shadow text-brand-green-800' : 'text-gray-500 hover:text-gray-700'
              }`}>
              Register
            </button>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label htmlFor="name" className="input-label">Full Name</label>
                  <input id="name" name="name" type="text" required value={form.name}
                    onChange={handle} placeholder="Priya Sharma" className="input" />
                </div>
                <div>
                  <label htmlFor="phone" className="input-label">Phone (optional)</label>
                  <input id="phone" name="phone" type="tel" value={form.phone}
                    onChange={handle} placeholder="9876543210" className="input" />
                </div>
              </>
            )}

            <div>
              <label htmlFor="email" className="input-label">Email Address</label>
              <input id="email" name="email" type="email" required value={form.email}
                onChange={handle} placeholder="you@example.com" className="input" />
            </div>

            <div>
              <label htmlFor="password" className="input-label">Password</label>
              <input id="password" name="password" type="password" required value={form.password}
                onChange={handle} placeholder={isRegister ? 'At least 8 characters' : '••••••••'} className="input" />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary w-full mt-2">
              {loading
                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : isRegister ? 'Create Account' : 'Login'
              }
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            <Link to="/" className="text-brand-green-700 hover:underline">← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
