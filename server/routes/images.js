// Public: serves product images uploaded through the admin dashboard.
import { Router } from 'express';
import { ObjectId } from 'mongodb';
import { col } from '../db.js';

const router = Router();

router.get('/:id', async (req, res) => {
  if (!ObjectId.isValid(req.params.id)) return res.status(404).end();
  const img = await col.images().findOne({ _id: new ObjectId(req.params.id) });
  if (!img) return res.status(404).end();
  res.set('Content-Type', img.contentType);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(img.data.buffer);
});

export default router;
