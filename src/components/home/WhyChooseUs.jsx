// src/components/home/WhyChooseUs.jsx
const features = [
  {
    icon: '❄️',
    title: 'Cold-Pressed',
    desc: 'Extracted below 40°C to preserve all nutrients, antioxidants, and natural flavour.',
  },
  {
    icon: '🌿',
    title: 'No Chemicals',
    desc: 'Zero solvents, zero preservatives. What you see is exactly what you get.',
  },
  {
    icon: '🏭',
    title: 'Direct from Mill',
    desc: 'We own our press. No middlemen — fresher oil, better price.',
  },
  {
    icon: '🔬',
    title: 'Lab Tested',
    desc: 'Every batch is tested for purity, acidity, and contaminants before dispatch.',
  },
  {
    icon: '📦',
    title: 'Fresh Packaging',
    desc: 'Dark glass and food-grade PET bottles protect the oil from light and oxidation.',
  },
  {
    icon: '🚚',
    title: 'Fast Delivery',
    desc: 'Pan-India shipping. Orders packed and dispatched within 24 hours.',
  },
]

export default function WhyChooseUs() {
  return (
    <section id="about" className="section bg-brand-cream">
      <div className="container-main">
        <div className="text-center mb-12">
          <p className="text-brand-green-600 font-semibold text-sm uppercase tracking-widest mb-2">Why Us</p>
          <h2 className="section-heading text-center">Why Choose Fresh & Pure?</h2>
          <p className="section-subheading mx-auto text-center">
            We believe in oils the way nature intended — nothing added, nothing removed.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={f.title}
              className="group p-6 bg-white rounded-2xl shadow-card hover:shadow-card-hover
                         transition-all duration-300 hover:-translate-y-1 border border-transparent
                         hover:border-brand-green-100">
              <div className="w-12 h-12 rounded-xl bg-brand-green-50 flex items-center justify-center
                              text-2xl mb-4 group-hover:bg-brand-green-100 transition-colors duration-200">
                {f.icon}
              </div>
              <h3 className="font-heading font-semibold text-gray-900 text-lg mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
