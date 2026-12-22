// Puts the starter catalogue (src/data/products.js) into MongoDB.
//
//   npm run seed            only if the products collection is empty
//   npm run seed -- --force replace the database products with the file
//                           (overwrites changes made in the admin dashboard!)
import { connect, col, close } from './db.js';
import { defaultProducts } from '../src/data/products.js';

const force = process.argv.includes('--force');
await connect();
const existing = await col.products().countDocuments();
if (existing && !force) {
  console.log(`MongoDB already has ${existing} products — nothing changed. Manage products in /admin, or use --force.`);
} else {
  const ops = defaultProducts.map((p, i) => ({
    replaceOne: { filter: { id: p.id }, replacement: { ...p, sortOrder: i, updatedAt: new Date() }, upsert: true },
  }));
  const result = await col.products().bulkWrite(ops);
  const removed = force ? await col.products().deleteMany({ id: { $nin: defaultProducts.map((p) => p.id) } }) : { deletedCount: 0 };
  console.log(`Products: ${result.upsertedCount} added, ${result.modifiedCount} updated, ${removed.deletedCount} removed.`);
}
await close();
