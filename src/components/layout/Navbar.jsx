// src/components/layout/Navbar.jsx
import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Navbar({ settings = {} }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/')
    setDropOpen(false)
    setMobileOpen(false)
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/#products', label: 'Products' },
    { to: '/#about', label: 'About' },
    { to: '/#contact', label: 'Contact' },
  ]

  const isHomePage = location.pathname === '/'
  const isDarkNav = isHomePage && !scrolled

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-white/95 backdrop-blur-md shadow-md py-1 border-b border-gray-100'
        : isHomePage
          ? 'bg-gradient-to-b from-black/60 via-black/30 to-transparent py-2'
          : 'bg-white/95 backdrop-blur-md shadow-sm py-1 border-b border-gray-100'
    }`}>
      <div className="container-main">
        <nav className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-200 shadow-md ${
              isDarkNav ? 'bg-brand-gold-500 text-brand-green-950 group-hover:bg-brand-gold-400' : 'bg-brand-green-700 text-white group-hover:bg-brand-green-800'
            }`}>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
              </svg>
            </div>
            <div>
              <span className={`font-heading font-bold text-lg leading-none block transition-colors ${
                isDarkNav ? 'text-white drop-shadow-sm' : 'text-deep-green'
              }`}>
                {settings.brand_name || 'Fresh & Pure'}
              </span>
              <span className={`text-xs leading-none hidden sm:block mt-0.5 transition-colors ${
                isDarkNav ? 'text-gray-200/90' : 'text-gray-500'
              }`}>
                {settings.tagline || 'Cold-Pressed Goodness'}
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(l => (
              <a key={l.to} href={l.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isDarkNav
                    ? 'text-gray-100 hover:text-white hover:bg-white/10 drop-shadow-sm'
                    : 'text-gray-700 hover:text-brand-green-700 hover:bg-brand-green-50'
                }`}>
                {l.label}
              </a>
            ))}
          </div>

          {/* Desktop right */}
          <div className="hidden lg:flex items-center gap-3">
            {/* WhatsApp */}
            {settings.whatsapp && (
              <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer"
                className="btn btn-gold btn-sm shadow-sm">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Order on WhatsApp
              </a>
            )}

            {/* Auth */}
            {user ? (
              <div className="relative">
                <button onClick={() => setDropOpen(!dropOpen)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium text-sm transition-colors ${
                    isDarkNav
                      ? 'bg-white/15 text-white hover:bg-white/25 border border-white/20 backdrop-blur-sm'
                      : 'bg-brand-green-50 text-brand-green-800 hover:bg-brand-green-100'
                  }`}>
                  <div className="w-6 h-6 rounded-full bg-brand-gold-500 text-brand-green-950 flex items-center justify-center text-xs font-bold">
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  {user.name?.split(' ')[0]}
                </button>
                {dropOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                    <Link to="/account" onClick={() => setDropOpen(false)}
                      className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">My Account</Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" onClick={() => setDropOpen(false)}
                        className="block px-4 py-2.5 text-sm text-brand-green-700 font-medium hover:bg-brand-green-50">
                        Admin Panel ↗
                      </Link>
                    )}
                    <hr className="my-1 border-gray-100" />
                    <button onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className={`btn btn-sm transition-all duration-200 ${
                isDarkNav
                  ? 'bg-white/10 text-white border border-white/40 hover:bg-white hover:text-brand-green-900 shadow-sm'
                  : 'btn-outline'
              }`}>
                Login
              </Link>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button className={`lg:hidden p-2 rounded-lg transition-colors ${
            isDarkNav ? 'text-white hover:bg-white/10' : 'text-gray-700 hover:bg-gray-100'
          }`}
            onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </nav>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-white/95 backdrop-blur-xl border border-gray-100 py-4 px-3 space-y-1 shadow-2xl rounded-2xl mt-2">
            {navLinks.map(l => (
              <a key={l.to} href={l.to} onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 rounded-xl text-sm font-medium text-gray-800 hover:bg-brand-green-50 hover:text-brand-green-700">
                {l.label}
              </a>
            ))}
            <hr className="border-gray-100 my-2" />
            {user ? (
              <>
                <Link to="/account" onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50">
                  My Account
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 rounded-xl text-sm font-medium text-brand-green-700 hover:bg-brand-green-50">
                    Admin Panel
                  </Link>
                )}
                <button onClick={handleLogout}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 rounded-xl text-sm font-medium bg-brand-green-700 text-white text-center shadow-md">
                Login
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
