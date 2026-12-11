import { q } from './db.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export const bad = (message) => {
  throw new HttpError(400, message);
};
export const str = (v, max = 255) => (v == null ? '' : String(v)).trim().slice(0, max);
export const num = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};
export const isPhone = (p) => /^[6-9]\d{9}$/.test(p);
export const isEmail = (e) => /^\S+@\S+\.\S+$/.test(e);
export const slugify = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 80);
export const yymmdd = () => {
  const d = new Date();
  return String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
};

export const REPAIR_STATUSES = [
  'Booking Received',
  'Device Received',
  'Under Diagnosis',
  'Repair in Progress',
  'Waiting for Parts',
  'Repair Completed',
  'Delivered',
];

export async function getSettings() {
  const rows = await q('SELECT k, v FROM settings');
  const out = {};
  for (const r of rows) out[r.k] = r.v;
  return out;
}

// Returns { coupon, discount } or throws a 400 with a clear message.
export async function applyCoupon(code, subtotal) {
  const c = str(code, 40).toUpperCase();
  if (!c) return { coupon: null, discount: 0 };
  const rows = await q(
    'SELECT * FROM coupons WHERE code = ? AND is_active = 1 AND (expires_at IS NULL OR expires_at >= CURDATE())',
    [c]
  );
  if (!rows.length) bad('This coupon code is not valid');
  const coupon = rows[0];
  if (subtotal < Number(coupon.min_order)) bad(`This coupon needs an order of at least Rs. ${coupon.min_order}`);
  let discount = coupon.type === 'percent' ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value);
  discount = Math.min(Math.round(discount), subtotal);
  return { coupon, discount };
}
