// src/components/home/Testimonials.jsx
const testimonials = [
  {
    name: 'Priya Sharma',
    city: 'Mumbai',
    rating: 5,
    text: 'The mustard oil is exactly how it should be — pungent, golden, and full of flavour. Been using it for 3 months now and my family absolutely loves it.',
    avatar: 'P',
  },
  {
    name: 'Rajesh Patel',
    city: 'Ahmedabad',
    rating: 5,
    text: 'Switched from branded refined oil to Fresh & Pure groundnut oil and the difference is night and day. Tastes so much better in my Gujarati dishes.',
    avatar: 'R',
  },
  {
    name: 'Ananya Reddy',
    city: 'Hyderabad',
    rating: 5,
    text: 'The sesame oil is wonderful for traditional cooking. Placed my order on WhatsApp and received it in 2 days. Very happy with the service!',
    avatar: 'A',
  },
  {
    name: 'Suresh Menon',
    city: 'Kerala',
    rating: 5,
    text: 'Virgin coconut oil is pure and fragrant. I use it for everything — cooking, hair, and skincare. Genuinely the best quality I\'ve found online.',
    avatar: 'S',
  },
]

function Stars({ count }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} className={`w-4 h-4 ${i < count ? 'text-brand-gold-400' : 'text-gray-200'}`}
          fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function Testimonials() {
  return (
    <section className="section bg-brand-green-800 text-white overflow-hidden">
      <div className="container-main">
        <div className="text-center mb-12">
          <p className="text-brand-gold-400 font-semibold text-sm uppercase tracking-widest mb-2">
            Happy Customers
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-3">
            What Our Customers Say
          </h2>
          <p className="text-brand-green-200 text-base max-w-xl mx-auto">
            Thousands of families trust Fresh & Pure for their daily cooking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {testimonials.map((t) => (
            <div key={t.name}
              className="p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/10
                         hover:bg-white/15 transition-all duration-300">
              <Stars count={t.rating} />
              <p className="text-gray-200 text-sm leading-relaxed mt-3 mb-4 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand-gold-400 text-deep-forest font-bold
                                flex items-center justify-center text-sm">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{t.name}</p>
                  <p className="text-brand-green-300 text-xs">{t.city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
