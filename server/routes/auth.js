import { Router } from 'express';
import { col } from '../db.js';
import {
  createSession,
  deleteSession,
  deleteUserSessions,
  hashPassword,
  publicUser,
  requireUser,
  verifyPassword,
} from '../auth.js';
import { normaliseEmail, validateEmail, validatePassword, validatePhone } from '../../src/services/validation.js';

const router = Router();
const str = (v) => (typeof v === 'string' ? v : '');

// POST /api/auth/register  { name, email, phone, password } -> { user, token }
router.post('/register', async (req, res) => {
  const name = str(req.body.name).trim();
  const email = normaliseEmail(str(req.body.email));
  const phone = str(req.body.phone).trim();
  const password = str(req.body.password);

  const errors = {};
  if (!name) errors.name = 'Please enter your name.';
  const e = validateEmail(email) || '';
  if (e) errors.email = e;
  const p = validatePhone(phone);
  if (p) errors.phone = p;
  const pw = validatePassword(password);
  if (pw) errors.password = pw;
  const [field] = Object.keys(errors);
  if (field) return res.status(400).json({ error: errors[field], field });

  const doc = {
    name: name.slice(0, 100),
    email,
    phone,
    address: '',
    city: '',
    passwordHash: await hashPassword(password),
    createdAt: new Date(),
  };
  try {
    const { insertedId } = await col.users().insertOne(doc);
    doc._id = insertedId;
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'An account with this email already exists.', field: 'email' });
    throw err;
  }
  res.status(201).json({ user: publicUser(doc), token: await createSession(doc._id) });
});

// POST /api/auth/login  { email, password } -> { user, token }
router.post('/login', async (req, res) => {
  const user = await col.users().findOne({ email: normaliseEmail(str(req.body.email)) });
  if (!user || !(await verifyPassword(str(req.body.password), user.passwordHash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  res.json({ user: publicUser(user), token: await createSession(user._id) });
});

// POST /api/auth/logout
router.post('/logout', requireUser, async (req, res) => {
  await deleteSession(req.token);
  res.json({ ok: true });
});

// GET /api/auth/me -> { user }
router.get('/me', requireUser, (req, res) => res.json({ user: publicUser(req.user) }));

// PATCH /api/auth/me  { name?, phone?, address?, city? } -> { user }
router.patch('/me', requireUser, async (req, res) => {
  const patch = {};
  for (const key of ['name', 'phone', 'address', 'city']) {
    if (key in req.body) patch[key] = str(req.body[key]).trim().slice(0, key === 'address' ? 300 : 100);
  }
  if ('name' in patch && !patch.name) return res.status(400).json({ error: 'Please enter your name.', field: 'name' });
  if ('phone' in patch) {
    const p = validatePhone(patch.phone);
    if (p) return res.status(400).json({ error: p, field: 'phone' });
  }
  const user = await col.users().findOneAndUpdate({ _id: req.user._id }, { $set: patch }, { returnDocument: 'after' });
  res.json({ user: publicUser(user) });
});

// POST /api/auth/password  { current, next }
router.post('/password', requireUser, async (req, res) => {
  if (!(await verifyPassword(str(req.body.current), req.user.passwordHash))) {
    return res.status(400).json({ error: 'Your current password is incorrect.', field: 'currentPassword' });
  }
  const pw = validatePassword(str(req.body.next));
  if (pw) return res.status(400).json({ error: pw, field: 'next' });
  await col.users().updateOne({ _id: req.user._id }, { $set: { passwordHash: await hashPassword(str(req.body.next)) } });
  // Sign out other devices; keep this one.
  await deleteUserSessions(req.user._id, req.token);
  res.json({ ok: true });
});

export default router;
