// Password hashing and session tokens (Node's built-in crypto, no extra deps).
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { col } from './db.js';

const scrypt = promisify(scryptCb);
const SESSION_DAYS = 30;

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64);
  return `scrypt:${salt}:${key.toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  const [, salt, hex] = String(stored).split(':');
  if (!salt || !hex) return false;
  const key = await scrypt(password, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  return expected.length === key.length && timingSafeEqual(expected, key);
}

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

/** Creates a session and returns the raw token (only its hash is stored). */
export async function createSession(userId) {
  const token = randomBytes(32).toString('hex');
  await col.sessions().insertOne({
    tokenHash: sha256(token),
    userId,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5),
  });
  return token;
}

export async function deleteSession(token) {
  await col.sessions().deleteOne({ tokenHash: sha256(token) });
}

export async function deleteUserSessions(userId, exceptToken) {
  const filter = { userId };
  if (exceptToken) filter.tokenHash = { $ne: sha256(exceptToken) };
  await col.sessions().deleteMany(filter);
}

/** The user (without password) for a request's Bearer token, or null. */
export async function userFromRequest(req) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const session = await col.sessions().findOne({ tokenHash: sha256(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const user = await col.users().findOne({ _id: session.userId });
  if (!user) return null;
  req.token = token;
  return user;
}

/** Shape sent to the browser: never includes the password hash. */
export function publicUser(u) {
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    phone: u.phone,
    address: u.address ?? '',
    city: u.city ?? '',
    createdAt: u.createdAt,
    role: u.role === 'admin' ? 'admin' : 'customer',
  };
}

/** Express middleware: requires a signed-in admin (sets req.user). */
export async function requireAdmin(req, res, next) {
  try {
    const user = await userFromRequest(req);
    if (!user) return res.status(401).json({ error: 'Please sign in.' });
    if (user.role !== 'admin') return res.status(403).json({ error: 'This area is for administrators only.' });
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/** Express middleware: requires a signed-in user (sets req.user). */
export async function requireUser(req, res, next) {
  try {
    const user = await userFromRequest(req);
    if (!user) return res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
