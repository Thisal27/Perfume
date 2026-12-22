// Admin dashboard API calls (server/routes/admin.js). Admins only.
import { api, ApiError, getSession, loadCatalogue } from './api';

export const getStats = () => api('/admin/stats');
export const getAdminProducts = () => api('/admin/products');
export const getOrders = (status) => api(`/admin/orders${status ? `?status=${status}` : ''}`);
export const setOrderStatus = (orderNumber, status) =>
  api(`/admin/orders/${encodeURIComponent(orderNumber)}`, { method: 'PATCH', body: { status } });
export const getCustomers = () => api('/admin/customers');

// Product changes also refresh the shop's in-memory catalogue.
export async function saveProduct(id, data) {
  const saved = await api(id ? `/admin/products/${id}` : '/admin/products', { method: id ? 'PUT' : 'POST', body: data });
  await loadCatalogue();
  return saved;
}

export async function deleteProduct(id) {
  await api(`/admin/products/${id}`, { method: 'DELETE' });
  await loadCatalogue();
}

/** Resizes an image in the browser (max 1200px, JPEG) so uploads stay small. */
async function resize(file, max = 1200) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#121212'; // background for transparent PNGs
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
}

/** Uploads a product photo; returns its URL (e.g. /api/images/66f…). */
export async function uploadImage(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new ApiError('Choose a JPG, PNG or WebP image.');
  const blob = await resize(file);
  let res;
  try {
    res = await fetch('/api/admin/images', {
      method: 'POST',
      headers: { 'Content-Type': 'image/jpeg', Authorization: `Bearer ${getSession()?.token}` },
      body: blob,
    });
  } catch {
    throw new ApiError("We couldn't reach the server. Please try again.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || 'Upload failed. Please try again.', res.status);
  return data.url;
}
