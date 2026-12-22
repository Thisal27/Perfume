import { products } from '../data/products';

/** True when every word of `q` appears in the product's name, brand, category, type or notes. */
export function matchesQuery(p, q) {
  if (!q) return true;
  const haystack = [p.name, p.brand, p.category, p.type, ...p.notes.top, ...p.notes.heart, ...p.notes.base]
    .join(' ')
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

/** Products matching a search, best matches (name/brand hits) first. */
export function searchProducts(q, list = products) {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  const score = (p) => (p.name.toLowerCase().includes(query) ? 0 : p.brand.toLowerCase().includes(query) ? 1 : 2);
  return list.filter((p) => matchesQuery(p, query)).sort((a, b) => score(a) - score(b));
}
