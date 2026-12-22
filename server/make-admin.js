// Gives an existing account admin access (or removes it).
//   npm run make-admin -- someone@example.com
//   npm run make-admin -- someone@example.com --remove
import { connect, col, close } from './db.js';

const email = process.argv.slice(2).find((a) => a.includes('@'))?.trim().toLowerCase();
const remove = process.argv.includes('--remove');
if (!email) {
  console.log('Usage: npm run make-admin -- you@example.com   (create the account on the website first)');
  process.exit(1);
}
await connect();
const res = await col.users().updateOne({ email }, remove ? { $unset: { role: '' } } : { $set: { role: 'admin' } });
console.log(res.matchedCount ? `${email} is ${remove ? 'no longer' : 'now'} an admin.` : `No account found for ${email}. Register it on the website first.`);
await close();
