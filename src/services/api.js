// Small fetch wrapper for the Aurum API (server/). In development Vite
// proxies /api to http://localhost:4000 (see vite.config.js).
import { setCatalogue } from '../data/products';

const SESSION_KEY = 'aurum-session-v2';

export class ApiError extends Error {
  constructor(message, status = 0, field) {
    super(message);
    this.status = status;
    this.field = field; // which form field the error belongs to, if any
  }
}

/** { token, user } for the signed-in visitor, or null. */
export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function setSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

export const SESSION_KEYS = [SESSION_KEY];

export async function api(path, { method = 'GET', body, signal } = {}) {
  const token = getSession()?.token;
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError("We couldn't reach the server. Please check your connection and try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = res.status >= 500 && !data.error ? "We couldn't reach the server. Please try again shortly." : data.error;
    throw new ApiError(message || 'Something went wrong. Please try again.', res.status, data.field);
  }
  return data;
}

/**
 * Loads the product catalogue from the database. If the API is slow or
 * down, the site keeps the built-in list in src/data/products.js.
 */
export async function loadCatalogue(timeoutMs = 4000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    setCatalogue(await api('/products', { signal: ctrl.signal }));
    return 'database';
  } catch {
    console.info('[Aurum] API unavailable — using the built-in product list.');
    return 'built-in';
  } finally {
    clearTimeout(timer);
  }
}
