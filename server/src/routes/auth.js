import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { q } from '../db.js';
import { auth, signToken } from '../middleware/auth.js';
import { wrap, bad, str, isPhone, isEmail, HttpError } from '../util.js';

const router = Router();
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role });

router.post(
  '/register',
  wrap(async (req, res) => {
    const name = str(req.body.name, 100);
    const email = str(req.body.email, 150).toLowerCase();
    const phone = str(req.body.phone, 15);
    const password = String(req.body.password || '');
    if (name.length < 2) bad('Please enter your name');
    if (!isEmail(email)) bad('Please enter a valid email address');
    if (!isPhone(phone)) bad('Please enter a valid 10-digit mobile number');
    if (password.length < 8) bad('Password must be at least 8 characters');

    const exists = await q('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) throw new HttpError(409, 'This email is already registered. Please log in.');

    const hash = await bcrypt.hash(password, 10);
    const r = await q('INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)', [name, email, phone, hash]);
    const user = { id: r.insertId, name, email, phone, role: 'customer' };
    res.json({ token: signToken(user), user });
  })
);

router.post(
  '/login',
  wrap(async (req, res) => {
    const email = str(req.body.email, 150).toLowerCase();
    const password = String(req.body.password || '');
    const rows = await q('SELECT * FROM users WHERE email = ?', [email]);
    const ok = rows.length && (await bcrypt.compare(password, rows[0].password_hash));
    if (!ok) throw new HttpError(401, 'Wrong email or password');
    res.json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
  })
);

router.get(
  '/me',
  auth(true),
  wrap(async (req, res) => {
    const rows = await q('SELECT id, name, email, phone, role FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length) throw new HttpError(401, 'Account not found');
    res.json({ user: rows[0] });
  })
);

router.put(
  '/profile',
  auth(true),
  wrap(async (req, res) => {
    const name = str(req.body.name, 100);
    const phone = str(req.body.phone, 15);
    if (name.length < 2) bad('Please enter your name');
    if (!isPhone(phone)) bad('Please enter a valid 10-digit mobile number');
    await q('UPDATE users SET name = ?, phone = ? WHERE id = ?', [name, phone, req.user.id]);
    const rows = await q('SELECT * FROM users WHERE id = ?', [req.user.id]);
    res.json({ user: publicUser(rows[0]), token: signToken(rows[0]) });
  })
);

router.put(
  '/password',
  auth(true),
  wrap(async (req, res) => {
    const current = String(req.body.current || '');
    const next = String(req.body.next || '');
    if (next.length < 8) bad('New password must be at least 8 characters');
    const rows = await q('SELECT * FROM users WHERE id = ?', [req.user.id]);
    if (!rows.length || !(await bcrypt.compare(current, rows[0].password_hash))) bad('Your current password is wrong');
    await q('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(next, 10), req.user.id]);
    res.json({ ok: true });
  })
);

export default router;
