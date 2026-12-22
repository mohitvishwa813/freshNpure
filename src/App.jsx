// src/App.jsx – root component: routing, providers, layout
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './components/ui/Toast'
import { getSettings } from './services/settings'

// Layout
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import WhatsAppFAB from './components/layout/WhatsAppFAB'

// Routes
import ProtectedRoute from './routes/ProtectedRoute'
import AdminRoute from './routes/AdminRoute'

// Public pages
import Home from './pages/Home'
import ProductDetails from './pages/ProductDetails'
import Login from './pages/Login'
import Account from './pages/Account'
import NotFound from './pages/NotFound'

// Admin pages
import AdminLayout from './components/admin/AdminLayout'
import AdminDashboard from './pages/admin/Dashboard'
import AdminProducts from './pages/admin/Products'
import AdminCategories from './pages/admin/Categories'
import AdminHero from './pages/admin/Hero'
import AdminSettings from './pages/admin/Settings'
import AdminCustomers from './pages/admin/Customers'

// Determines whether to show the public Navbar/Footer
function isAdminPath(pathname) {
  return pathname.startsWith('/admin')
}

function AppShell() {
  const location = useLocation()
  const [settings, setSettings] = useState({})
  const admin = isAdminPath(location.pathname)
  const isLogin = location.pathname === '/login'

  useEffect(() => {
    getSettings().then(setSettings).catch(() => {})
  }, [])

  // Scroll to top on route change (but allow hash anchors)
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location.pathname])

  return (
    <>
      {/* Public navbar (not on admin or login pages) */}
      {!admin && !isLogin && <Navbar settings={settings} />}

      <Routes>
        {/* Public */}
        <Route path="/" element={<Home settings={settings} />} />
        <Route path="/product/:slug" element={<ProductDetails settings={settings} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/account" element={
          <ProtectedRoute><Account /></ProtectedRoute>
        } />

        {/* Admin */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminLayout><AdminDashboard /></AdminLayout>
          </AdminRoute>
        } />
        <Route path="/admin/products" element={
          <AdminRoute>
            <AdminLayout><AdminProducts /></AdminLayout>
          </AdminRoute>
        } />
        <Route path="/admin/categories" element={
          <AdminRoute>
            <AdminLayout><AdminCategories /></AdminLayout>
          </AdminRoute>
        } />
        <Route path="/admin/hero" element={
          <AdminRoute>
            <AdminLayout><AdminHero /></AdminLayout>
          </AdminRoute>
        } />
        <Route path="/admin/settings" element={
          <AdminRoute>
            <AdminLayout><AdminSettings /></AdminLayout>
          </AdminRoute>
        } />
        <Route path="/admin/customers" element={
          <AdminRoute>
            <AdminLayout><AdminCustomers /></AdminLayout>
          </AdminRoute>
        } />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* Public footer (not on admin or login pages) */}
      {!admin && !isLogin && <Footer settings={settings} />}

      {/* WhatsApp FAB on all public pages */}
      {!admin && <WhatsAppFAB number={settings.whatsapp} />}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
