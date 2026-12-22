// src/services/hero.js – public read for hero slides
import { db } from '../lib/turso'

export const DEFAULT_HERO_SLIDES = [
  {
    id: 1,
    heading: 'Pure, Cold-Pressed Cooking Oils',
    subheading: 'Extracted traditionally to retain full nutrition, flavour and aroma. 100% chemical-free.',
    button_text: 'Shop All Oils',
    button_link: '#products',
    image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1920&q=80',
    position: 0,
  },
  {
    id: 2,
    heading: 'Traditional Kachi Ghani Mustard Oil',
    subheading: 'Strong aroma, rich pungency, cold-pressed with zero adulteration.',
    button_text: 'View Mustard Oil',
    button_link: '#products',
    image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1920&q=80',
    position: 1,
  }
]

export async function getHeroSlides() {
  try {
    const { rows } = await db.execute(
      'SELECT id, heading, subheading, button_text, button_link, image_url, position FROM hero_slides WHERE is_active = 1 ORDER BY position ASC'
    )
    return rows && rows.length > 0 ? rows : DEFAULT_HERO_SLIDES
  } catch (err) {
    console.warn('Using default hero slides fallback:', err)
    return DEFAULT_HERO_SLIDES
  }
}
