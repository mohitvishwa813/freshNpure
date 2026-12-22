// src/components/home/HeroCarousel.jsx
import { useState, useEffect, useCallback } from 'react'
import { getHeroSlides } from '../../services/hero'
import { ikUrl } from '../../lib/imagekit'

function SkeletonHero() {
  return (
    <div className="relative min-h-screen bg-gray-200 animate-pulse flex items-center">
      <div className="container-main w-full">
        <div className="max-w-2xl space-y-6">
          <div className="skeleton h-4 w-40 rounded-full" />
          <div className="skeleton h-14 w-4/5 rounded-2xl" />
          <div className="skeleton h-6 w-3/5 rounded-xl" />
          <div className="flex gap-4 mt-8">
            <div className="skeleton h-12 w-36 rounded-xl" />
            <div className="skeleton h-12 w-36 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HeroCarousel() {
  const [slides, setSlides] = useState([])
  const [current, setCurrent] = useState(0)
  const [loading, setLoading] = useState(true)
  const [animating, setAnimating] = useState(false)

  useEffect(() => {
    getHeroSlides()
      .then(setSlides)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const goTo = useCallback((idx) => {
    if (animating) return
    setAnimating(true)
    setCurrent(idx)
    setTimeout(() => setAnimating(false), 700)
  }, [animating])

  useEffect(() => {
    if (slides.length < 2) return
    const timer = setInterval(() => {
      goTo((current + 1) % slides.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [slides.length, current, goTo])

  if (loading) return <SkeletonHero />
  if (!slides.length) return null

  const slide = slides[current]
  const bgImg = ikUrl(slide.image_url, { w: 1920, h: 1080, q: 70 })

  return (
    <section className="relative min-h-screen overflow-hidden" aria-label="Hero">
      {/* Background image with parallax feel */}
      <div className="absolute inset-0 transition-all duration-700">
        <img
          key={current}
          src={bgImg}
          alt={slide.heading}
          className="w-full h-full object-cover transition-opacity duration-700 animate-fade-in"
          loading="eager"
        />
        {/* Dark overlay + subtle green tint */}
        <div className="absolute inset-0 bg-gradient-to-r from-deep-forest/90 via-deep-forest/70 to-deep-forest/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep-forest/80 via-transparent to-black/40" />
      </div>

      {/* Pattern overlay */}
      <div className="absolute inset-0 bg-hero-pattern opacity-20" />

      {/* Content */}
      <div className="relative z-10 container-main h-screen flex items-center">
        <div className="max-w-2xl text-white pt-20">
          <p className="text-brand-gold-400 font-semibold text-sm uppercase tracking-widest mb-4 animate-slide-up">
            Premium Cold-Pressed Oils
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6
                         animate-slide-up" style={{ animationDelay: '0.1s' }}>
            {slide.heading}
          </h1>
          {slide.subheading && (
            <p className="text-gray-300 text-lg leading-relaxed mb-8 animate-slide-up max-w-lg"
              style={{ animationDelay: '0.2s' }}>
              {slide.subheading}
            </p>
          )}
          <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {slide.button_link && slide.button_text && (
              <a href={slide.button_link} className="btn btn-gold btn-lg">
                {slide.button_text}
              </a>
            )}
            <a href="#about" className="btn btn-outline btn-lg border-white/50 text-white hover:bg-white/10 hover:text-white">
              Learn More
            </a>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap gap-6 mt-12 animate-fade-in" style={{ animationDelay: '0.5s' }}>
            {[['🌿','100% Natural'],['❄️','Cold Pressed'],['🏆','Premium Quality']].map(([icon, label]) => (
              <div key={label} className="flex items-center gap-2 text-sm text-gray-300">
                <span>{icon}</span><span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Slide dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
          {slides.map((_, i) => (
            <button key={i} onClick={() => goTo(i)} aria-label={`Go to slide ${i + 1}`}
              className={`transition-all duration-300 rounded-full ${
                i === current ? 'w-8 h-2.5 bg-brand-gold-400' : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
              }`} />
          ))}
        </div>
      )}

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button onClick={() => goTo((current - 1 + slides.length) % slides.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full
                       bg-white/10 backdrop-blur-sm border border-white/20 text-white
                       hover:bg-white/20 transition-all duration-200 flex items-center justify-center"
            aria-label="Previous slide">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button onClick={() => goTo((current + 1) % slides.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full
                       bg-white/10 backdrop-blur-sm border border-white/20 text-white
                       hover:bg-white/20 transition-all duration-200 flex items-center justify-center"
            aria-label="Next slide">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Scroll indicator */}
      <div className="absolute bottom-8 right-8 z-10 hidden lg:flex flex-col items-center gap-2 text-white/50">
        <span className="text-xs font-medium tracking-widest rotate-90">SCROLL</span>
        <div className="w-px h-10 bg-white/30 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full bg-brand-gold-400 animate-pulse-slow" style={{ height: '40%' }} />
        </div>
      </div>
    </section>
  )
}
