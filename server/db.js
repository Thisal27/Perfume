// MongoDB connection + collection handles. See DATA_STRUCTURE.md.
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('MONGODB_URI is missing. Create server/.env (see server/.env.example).');
  process.exit(1);
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
let db;

export async function connect() {
  if (db) return db;
  await client.connect();
  db = client.db(process.env.MONGODB_DB || 'aurum');
  await ensureIndexes();
  return db;
}

export const col = {
  products: () => db.collection('products'),
  users: () => db.collection('users'),
  sessions: () => db.collection('sessions'),
  orders: () => db.collection('orders'),
  images: () => db.collection('images'),
};

async function ensureIndexes() {
  await Promise.all([
    col.products().createIndex({ id: 1 }, { unique: true }),
    col.users().createIndex({ email: 1 }, { unique: true }),
    col.sessions().createIndex({ tokenHash: 1 }, { unique: true }),
    // Sessions delete themselves when they expire.
    col.sessions().createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    col.orders().createIndex({ orderNumber: 1 }, { unique: true }),
    col.orders().createIndex({ userId: 1, createdAt: -1 }),
    col.orders().createIndex({ createdAt: -1 }),
  ]);
}

export async function close() {
  await client.close();
}
