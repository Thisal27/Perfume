// Product catalogue.
//
// Edit, add or remove products here, then run `npm run seed` to copy the
// changes into MongoDB. The site loads products from the API at start-up
// (src/services/api.js) and falls back to this list if the API is down.
// Components only rely on the fields documented below.
//
// Product fields:
//   id          unique string, also used in the URL (/product/:id)
//   name        perfume name
//   brand       brand name (used by the brand filter)
//   type        'EDT' | 'EDP' | 'Parfum' | 'Extrait'
//   category    fragrance family (used by the category filter)
//   gender      'Men' | 'Women' | 'Unisex'
//   image       path to an image in /public, or a full URL
//   shortDescription  one line for cards
//   description longer text for the details page
//   notes       { top: [], heart: [], base: [] }
//   sizes       [{ ml, price }] — price in LKR for each size sold (ml from BOTTLE_SIZES)
//   featured    shown on the home page when true
//   bestSeller  listed under Best Sellers in the menu when true
//   inStock     false shows the product as sold out
//
// Prices below are SAMPLE prices for demonstration only.

// Every bottle size the shop can sell. Each product lists the ones it offers
// (with a price) in its `sizes`. "standard" sizes are pre-ticked for new
// products in the admin dashboard; 150ml and 200ml are optional.
export const BOTTLE_SIZES = [
  { ml: 5, standard: true },
  { ml: 10, standard: true },
  { ml: 100, standard: true },
  { ml: 150, standard: false },
  { ml: 200, standard: false },
];
export const ALLOWED_ML = BOTTLE_SIZES.map((s) => s.ml);

export const PRODUCT_TYPES = ['EDT', 'EDP', 'Parfum', 'Extrait'];
export const GENDERS = ['Men', 'Women', 'Unisex'];

/** "Decant" for small atomisers, "Full bottle" for 100ml and up. */
export const sizeLabel = (ml) => (ml >= 100 ? 'Full bottle' : 'Decant');

export const CATEGORIES = [
  'Sweet & Gourmand',
  'Fresh & Aquatic',
  'Oriental & Spicy',
  'Woody & Smoky',
];

// Built-in catalogue. Also the source for `npm run seed`, which copies it
// into MongoDB. When the API is running, the site uses the database copy.
export const defaultProducts = [
  {
    id: 'afnan-9pm-night-out',
    name: '9PM Night Out',
    brand: 'Afnan',
    type: 'EDP',
    category: 'Sweet & Gourmand',
    gender: 'Men',
    image: '/images/products/afnan-9pm-night-out.jpg',
    shortDescription: 'A dark, sweet evening scent built for late nights.',
    description:
      'A confident after-dark fragrance that opens bright and fruity before settling into a warm, sweet heart of vanilla and amber. Smooth, magnetic and long-lasting — made for evenings out and cooler weather.',
    notes: {
      top: ['Bergamot', 'Pineapple', 'Pink Pepper'],
      heart: ['Lavender', 'Orange Blossom', 'Cinnamon'],
      base: ['Vanilla', 'Amber', 'Tonka Bean'],
    },
    sizes: [
      { ml: 5, price: 2200 },
      { ml: 10, price: 3900 },
      { ml: 100, price: 15500 },
    ],
    featured: true,
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'afnan-9pm-rebel',
    name: '9PM Rebel',
    brand: 'Afnan',
    type: 'EDP',
    category: 'Sweet & Gourmand',
    gender: 'Men',
    image: '/images/products/afnan-9pm-rebel.jpg',
    shortDescription: 'Juicy fruit over a creamy, sweet amber base.',
    description:
      'A playful, crowd-pleasing scent that bursts with juicy tropical fruit before drying down to a soft, creamy blend of vanilla and woods. Easy to wear day or night, with excellent projection.',
    notes: {
      top: ['Pineapple', 'Apple', 'Bergamot'],
      heart: ['Lavender', 'Jasmine', 'Caramel'],
      base: ['Vanilla', 'Amber', 'Cedarwood'],
    },
    sizes: [
      { ml: 5, price: 1900 },
      { ml: 10, price: 3400 },
      { ml: 100, price: 13500 },
    ],
    featured: true,
    bestSeller: false,
    inStock: true,
  },
  {
    id: 'rasasi-hawas-ice',
    name: 'Hawas Ice',
    brand: 'Rasasi',
    type: 'EDP',
    category: 'Fresh & Aquatic',
    gender: 'Men',
    image: '/images/products/rasasi-hawas-ice.jpg',
    shortDescription: 'An icy, fruity aquatic made for tropical heat.',
    description:
      'A cooling, ultra-fresh take on the aquatic family. Crisp citrus and frosted apple meet a clean marine accord over soft musk — perfect for Sri Lankan sunshine, the office and everyday wear.',
    notes: {
      top: ['Apple', 'Lemon', 'Bergamot'],
      heart: ['Marine Accord', 'Plum', 'Orange Blossom'],
      base: ['Musk', 'Ambergris', 'Driftwood'],
    },
    sizes: [
      { ml: 5, price: 2400 },
      { ml: 10, price: 4300 },
      { ml: 100, price: 18500 },
    ],
    featured: true,
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'lattafa-khamrah',
    name: 'Khamrah',
    brand: 'Lattafa',
    type: 'EDP',
    category: 'Oriental & Spicy',
    gender: 'Unisex',
    image: '/images/products/lattafa-khamrah.jpg',
    shortDescription: 'Warm spice, dates and praline — rich and addictive.',
    description:
      'An opulent oriental gourmand. Cinnamon and nutmeg glow over sweet dates and praline, wrapped in vanilla, tonka and amberwood. Cosy, luxurious and unforgettable — a modern Middle Eastern icon.',
    notes: {
      top: ['Cinnamon', 'Nutmeg', 'Bergamot'],
      heart: ['Dates', 'Praline', 'Tuberose'],
      base: ['Vanilla', 'Tonka Bean', 'Amberwood'],
    },
    sizes: [
      { ml: 5, price: 2300 },
      { ml: 10, price: 4100 },
      { ml: 100, price: 16500 },
    ],
    featured: true,
    bestSeller: true,
    inStock: true,
  },
  {
    id: 'french-avenue-vulcan-feu',
    name: 'Vulcan Feu',
    brand: 'French Avenue',
    type: 'EDP',
    category: 'Woody & Smoky',
    gender: 'Unisex',
    image: '/images/products/french-avenue-vulcan-feu.jpg',
    shortDescription: 'Fiery fruit and smoky woods with real presence.',
    description:
      'A bold, statement fragrance inspired by volcanic heat. Bright fruit and spice ignite over smoky woods and resins, creating a dense trail that lingers for hours. For those who like to be noticed.',
    notes: {
      top: ['Mandarin', 'Pink Pepper', 'Saffron'],
      heart: ['Plum', 'Rose', 'Leather'],
      base: ['Oud', 'Incense', 'Patchouli'],
    },
    sizes: [
      { ml: 5, price: 2800 },
      { ml: 10, price: 5100 },
      { ml: 100, price: 21000 },
    ],
    featured: false,
    bestSeller: false,
    inStock: true,
  },
];

// ---- Helpers -------------------------------------------------------------

const brandsOf = (list) => [...new Set(list.map((p) => p.brand))].sort();

// The live catalogue. `products` and `BRANDS` are live bindings: importers
// always see the latest value after setCatalogue() runs.
export let products = defaultProducts;
export let BRANDS = brandsOf(products);

/** Replace the catalogue (called once at start-up with the database copy). */
export function setCatalogue(list) {
  if (!Array.isArray(list) || !list.length) return;
  products = list;
  BRANDS = brandsOf(list);
}

export function getProductById(id) {
  return products.find((p) => p.id === id);
}

export function getStartingPrice(product) {
  return Math.min(...product.sizes.map((s) => s.price));
}

export function getFeaturedProducts() {
  return products.filter((p) => p.featured);
}

export function getRelatedProducts(product, limit = 3) {
  return products
    .filter((p) => p.id !== product.id)
    .sort((a, b) => (b.category === product.category) - (a.category === product.category))
    .slice(0, limit);
}

export function getBestSellers() {
  return products.filter((p) => p.bestSeller);
}
