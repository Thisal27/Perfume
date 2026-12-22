import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { col } from '../db.js';
import { requireUser, userFromRequest } from '../auth.js';

const router = Router();
const MAX_QTY = 20;

function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `AUR-${ymd}-${randomBytes(2).toString('hex').toUpperCase()}`;
}

const publicOrder = ({ _id, userId, ...o }) => o;

// POST /api/orders  { items: [{ productId, ml, quantity }], customer?: {...} } -> order
// Prices are always taken from the database, never from the browser.
router.post('/', async (req, res) => {
  const raw = Array.isArray(req.body.items) ? req.body.items.slice(0, 50) : [];
  if (!raw.length) return res.status(400).json({ error: 'Your bag is empty.' });

  const ids = [...new Set(raw.map((i) => String(i.productId)))];
  const products = await col.products().find({ id: { $in: ids } }).toArray();
  const byId = new Map(products.map((p) => [p.id, p]));

  const items = [];
  for (const i of raw) {
    const product = byId.get(String(i.productId));
    const size = product?.sizes.find((s) => s.ml === Number(i.ml));
    const quantity = Math.max(1, Math.min(MAX_QTY, Math.floor(Number(i.quantity)) || 1));
    if (!product || !size || !product.inStock) {
      return res.status(400).json({ error: `An item in your bag is no longer available (${i.productId} ${i.ml}ml).` });
    }
    items.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      ml: size.ml,
      unitPrice: size.price,
      quantity,
      lineTotal: size.price * quantity,
    });
  }

  const user = await userFromRequest(req);
  const c = req.body.customer ?? {};
  const customer = user
    ? { name: user.name, email: user.email, phone: user.phone, address: user.address, city: user.city }
    : { name: String(c.name ?? '').slice(0, 100), phone: String(c.phone ?? '').slice(0, 30) };

  const order = {
    orderNumber: orderNumber(),
    userId: user?._id ?? null,
    customer,
    items,
    subtotal: items.reduce((n, i) => n + i.lineTotal, 0),
    currency: 'LKR',
    status: 'pending',
    channel: 'whatsapp',
    createdAt: new Date(),
  };
  // Retry on the (unlikely) order-number collision.
  for (let attempt = 0; ; attempt++) {
    try {
      await col.orders().insertOne(order);
      break;
    } catch (err) {
      if (err.code !== 11000 || attempt > 3) throw err;
      order.orderNumber = orderNumber();
      delete order._id;
    }
  }
  res.status(201).json(publicOrder(order));
});

// GET /api/orders/mine -> [order]
router.get('/mine', requireUser, async (req, res) => {
  const list = await col.orders().find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50).toArray();
  res.json(list.map(publicOrder));
});

export default router;
