// src/pages/NotFound.jsx
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-brand-cream flex flex-col items-center justify-center text-center p-8">
      <div className="text-8xl mb-6 animate-float">🌿</div>
      <h1 className="font-heading text-6xl font-bold text-brand-green-800 mb-3">404</h1>
      <p className="text-xl text-gray-600 mb-2">Oops! Page not found.</p>
      <p className="text-gray-400 text-sm mb-8 max-w-sm">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <Link to="/" className="btn btn-primary btn-lg">← Back to Home</Link>
    </div>
  )
}
