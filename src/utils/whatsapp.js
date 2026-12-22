// src/utils/whatsapp.js
// Builds the wa.me link for placing an order

/**
 * @param {object} opts
 * @param {string} opts.number  – WhatsApp number from site_settings (e.g. "919876543210")
 * @param {object} opts.product – { name, size, price }
 * @param {string} [opts.customerName]
 */
export function buildWhatsAppLink({ number, product, customerName }) {
  const name = customerName ? `\nCustomer: ${customerName}` : ''
  const text = `Hi! I'd like to order:\n*${product.name}*\nSize: ${product.size}\nPrice: ₹${product.price}${name}\n\nPlease confirm availability.`
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`
}
