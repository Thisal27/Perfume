// Business details used across the site. Edit these values to update
// the brand name, contact details and social links everywhere at once.
export const siteConfig = {
  name: 'Aurum',
  tagline: 'Decants',
  fullName: 'Aurum Decants',
  description:
    'Authentic designer and niche fragrances, hand-decanted in Sri Lanka. Discover your signature scent in 5ml and 10ml decants — then go for the full 100ml bottle.',
  currency: 'LKR',
  contact: {
    // WhatsApp number in international format, digits only (94 = Sri Lanka).
    whatsapp: '94770000000',
    phoneDisplay: '+94 77 000 0000',
    email: 'hello@aurumdecants.lk',
    location: 'Colombo, Sri Lanka',
    hours: 'Mon – Sat, 9.00am – 8.00pm',
  },
  social: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
  },
  delivery: 'Islandwide delivery across Sri Lanka',
  // Small text beside the logo on wide screens (one entry per line).
  house: ['Luxury', 'Fragrance', 'House'],
  // Shown in the strip at the bottom of the home page hero.
  highlights: [
    '100% Authentic Guaranteed',
    '5ml | 10ml Decants · 100ml Bottles',
    'Islandwide Delivery Across Sri Lanka',
    'Pay on Delivery Available',
  ],
  // Customer rating shown under the hero buttons. Leave rating as null until
  // you have real reviews; e.g. { rating: 4.9, count: '1,200+' }.
  reviews: { rating: null, count: '' },
};

export function whatsappLink(message = '') {
  const base = `https://wa.me/${siteConfig.contact.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
