// src/pages/Home.jsx
import { useEffect, useState } from 'react'
import HeroCarousel from '../components/home/HeroCarousel'
import ProductGrid from '../components/product/ProductGrid'
import WhyChooseUs from '../components/home/WhyChooseUs'
import Testimonials from '../components/home/Testimonials'

export default function Home({ settings }) {
  // Update document title from settings
  useEffect(() => {
    if (settings?.brand_name) {
      document.title = `${settings.brand_name} | Premium Cold-Pressed Edible Oils`
    }
  }, [settings])

  return (
    <>
      <HeroCarousel />
      <ProductGrid />
      <WhyChooseUs />
      <Testimonials />
    </>
  )
}
