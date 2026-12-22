// Validates and cleans product data sent by the admin dashboard.
import { ALLOWED_ML, CATEGORIES, GENDERS, PRODUCT_TYPES as TYPES } from '../src/data/products.js';

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (v) =>
  (Array.isArray(v) ? v : typeof v === 'string' ? v.split(',') : [])
    .map((s) => text(String(s), 40))
    .filter(Boolean)
    .slice(0, 8);

export const MAX_PRICE = 1_000_000;

export function slugify(s) {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

/** Returns { product } or { error, field }. `id` is not touched here. */
export function cleanProduct(body = {}) {
  const p = {
    name: text(body.name, 80),
    brand: text(body.brand, 60),
    type: TYPES.includes(body.type) ? body.type : '',
    category: CATEGORIES.includes(body.category) ? body.category : '',
    gender: GENDERS.includes(body.gender) ? body.gender : '',
    image: text(body.image, 300),
    shortDescription: text(body.shortDescription, 160),
    description: text(body.description, 2000),
    notes: { top: list(body.notes?.top), heart: list(body.notes?.heart), base: list(body.notes?.base) },
    featured: Boolean(body.featured),
    bestSeller: Boolean(body.bestSeller),
    inStock: body.inStock === undefined ? true : Boolean(body.inStock),
  };

  const seen = new Set();
  p.sizes = (Array.isArray(body.sizes) ? body.sizes : [])
    .map((s) => ({ ml: Number(s?.ml), price: Math.round(Number(s?.price)) }))
    .filter((s) => ALLOWED_ML.includes(s.ml) && !seen.has(s.ml) && seen.add(s.ml))
    .sort((a, b) => a.ml - b.ml);

  if (!p.name) return { error: 'Please enter the perfume name.', field: 'name' };
  if (!p.brand) return { error: 'Please enter the brand.', field: 'brand' };
  if (!p.type) return { error: 'Choose a concentration (EDT, EDP…).', field: 'type' };
  if (!p.category) return { error: 'Choose a fragrance family.', field: 'category' };
  if (!p.gender) return { error: 'Choose who it is for.', field: 'gender' };
  if (!p.image) return { error: 'Please add a product image.', field: 'image' };
  if (!p.sizes.length) return { error: 'Tick at least one bottle size.', field: 'sizes' };
  const missing = p.sizes.find((s) => !Number.isFinite(s.price) || s.price <= 0);
  if (missing) return { error: `Enter a price for the ${missing.ml}ml size.`, field: 'sizes' };
  const huge = p.sizes.find((s) => s.price > MAX_PRICE);
  if (huge) return { error: `The ${huge.ml}ml price looks too high (max LKR 1,000,000). Please check it.`, field: 'sizes' };
  if (!p.shortDescription) p.shortDescription = p.description.split(/(?<=\.)\s/)[0]?.slice(0, 160) ?? '';
  return { product: p };
}
