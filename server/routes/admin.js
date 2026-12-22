// Admin-only API: products, images, orders, customers, stats.
import { Router } from 'express';
import { Binary, ObjectId } from 'mongodb';
import { col } from '../db.js';
import { publicUser, requireAdmin } from '../auth.js';
import { cleanProduct, slugify } from '../productSchema.js';

const router = Router();
router.use(requireAdmin);

const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const hide = { projection: { _id: 0 } };
const IMAGE_PREFIX = '/api/images/';

async function deleteImageIfUnused(url, exceptId) {
  if (!url?.startsWith(IMAGE_PREFIX)) return; // only images uploaded here
  const id = url.slice(IMAGE_PREFIX.length);
  if (!ObjectId.isValid(id)) return;
  const stillUsed = await col.products().countDocuments({ image: url, id: { $ne: exceptId } });
  if (!stillUsed) await col.images().deleteOne({ _id: new ObjectId(id) });
}

// ---- overview -------------------------------------------------------------

router.get('/stats', async (_req, res) => {
  const [products, customers, orders, byStatus, revenue] = await Promise.all([
    col.products().countDocuments(),
    col.users().countDocuments({ role: { $ne: 'admin' } }),
    col.orders().countDocuments(),
    col.orders().aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]).toArray(),
    col.orders()
      .aggregate([{ $match: { status: { $in: ['confirmed', 'shipped', 'delivered'] } } }, { $group: { _id: null, total: { $sum: '$subtotal' } } }])
      .toArray(),
  ]);
  const recentOrders = await col.orders().find({}, { projection: { _id: 0, userId: 0 } }).sort({ createdAt: -1 }).limit(5).toArray();
  res.json({
    products,
    customers,
    orders,
    ordersByStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.n])),
    revenue: revenue[0]?.total ?? 0,
    recentOrders,
  });
});

// ---- products -------------------------------------------------------------

router.get('/products', async (_req, res) => {
  res.json(await col.products().find({}, hide).sort({ sortOrder: 1 }).toArray());
});

router.post('/products', async (req, res) => {
  const { product, error, field } = cleanProduct(req.body);
  if (error) return res.status(400).json({ error, field });
  const base = slugify(`${product.brand} ${product.name}`) || 'perfume';
  let id = base;
  for (let n = 2; await col.products().countDocuments({ id }); n++) id = `${base}-${n}`;
  const last = await col.products().find().sort({ sortOrder: -1 }).limit(1).toArray();
  const doc = { id, ...product, sortOrder: (last[0]?.sortOrder ?? -1) + 1, createdAt: new Date(), updatedAt: new Date() };
  await col.products().insertOne(doc);
  const { _id, ...out } = doc;
  res.status(201).json(out);
});

router.put('/products/:id', async (req, res) => {
  const existing = await col.products().findOne({ id: req.params.id });
  if (!existing) return res.status(404).json({ error: 'Product not found.' });
  const { product, error, field } = cleanProduct(req.body);
  if (error) return res.status(400).json({ error, field });
  const updated = await col.products().findOneAndUpdate(
    { id: req.params.id },
    { $set: { ...product, updatedAt: new Date() } },
    { returnDocument: 'after', ...hide },
  );
  if (existing.image !== product.image) await deleteImageIfUnused(existing.image, existing.id);
  res.json(updated);
});

router.delete('/products/:id', async (req, res) => {
  const existing = await col.products().findOne({ id: req.params.id });
  if (!existing) return res.status(404).json({ error: 'Product not found.' });
  await col.products().deleteOne({ id: req.params.id });
  await deleteImageIfUnused(existing.image, existing.id);
  res.json({ ok: true });
});

// ---- images (raw bytes, already resized in the browser) -------------------

router.post('/images', async (req, res) => {
  const type = req.get('content-type');
  if (!Buffer.isBuffer(req.body) || !req.body.length) {
    return res.status(400).json({ error: 'Upload a JPG, PNG or WebP image (max 4 MB).' });
  }
  const { insertedId } = await col.images().insertOne({
    data: new Binary(req.body),
    contentType: type,
    size: req.body.length,
    uploadedBy: req.user._id,
    createdAt: new Date(),
  });
  res.status(201).json({ url: `${IMAGE_PREFIX}${insertedId}` });
});

// ---- orders ---------------------------------------------------------------

router.get('/orders', async (req, res) => {
  const filter = ORDER_STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  const list = await col.orders().find(filter, { projection: { _id: 0, userId: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
  res.json(list);
});

router.patch('/orders/:orderNumber', async (req, res) => {
  const status = req.body.status;
  if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status.' });
  const order = await col.orders().findOneAndUpdate(
    { orderNumber: req.params.orderNumber },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: 'after', projection: { _id: 0, userId: 0 } },
  );
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(order);
});

// ---- customers ------------------------------------------------------------

router.get('/customers', async (_req, res) => {
  const users = await col.users().find().sort({ createdAt: -1 }).limit(1000).toArray();
  const counts = await col.orders()
    .aggregate([{ $match: { userId: { $ne: null } } }, { $group: { _id: '$userId', n: { $sum: 1 }, spent: { $sum: '$subtotal' } } }])
    .toArray();
  const byUser = new Map(counts.map((c) => [String(c._id), c]));
  res.json(
    users.map((u) => ({
      ...publicUser(u),
      orders: byUser.get(String(u._id))?.n ?? 0,
      spent: byUser.get(String(u._id))?.spent ?? 0,
    })),
  );
});

export default router;
