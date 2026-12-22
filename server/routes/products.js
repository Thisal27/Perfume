import { Router } from 'express';
import { col } from '../db.js';

const router = Router();
const hide = { projection: { _id: 0, sortOrder: 0 } };

router.get('/', async (_req, res) => {
  const list = await col.products().find({}, hide).sort({ sortOrder: 1 }).toArray();
  res.json(list);
});

router.get('/:id', async (req, res) => {
  const product = await col.products().findOne({ id: req.params.id }, hide);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json(product);
});

export default router;
