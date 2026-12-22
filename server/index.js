// Aurum Decants API. Run with `npm run server` (reads server/.env).
import express from 'express';
import { connect } from './db.js';
import productsRouter from './routes/products.js';
import authRouter from './routes/auth.js';
import ordersRouter from './routes/orders.js';
import adminRouter from './routes/admin.js';
import imagesRouter from './routes/images.js';

const app = express();
app.disable('x-powered-by');
// Admin image uploads send raw image bytes; everything else is small JSON.
app.use('/api/admin/images', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '4mb' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/images', imagesRouter);
app.use('/api/admin', adminRouter);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

// Errors from any route (Express 5 forwards rejected promises here).
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' });
});

const port = Number(process.env.PORT) || 4000;
connect()
  .then(() => app.listen(port, () => console.log(`API ready on http://localhost:${port} (database: ${process.env.MONGODB_DB || 'aurum'})`)))
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Check MONGODB_URI in server/.env and that your IP is allowed in Atlas → Network Access.');
    process.exit(1);
  });
