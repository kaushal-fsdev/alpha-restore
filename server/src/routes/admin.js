// Admin dashboard API. "admin" can do everything, "staff" can manage orders, repairs and sell enquiries.
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { pool, q } from '../db.js';
import { role } from '../middleware/auth.js';
import { upload, publicPath } from '../middleware/upload.js';
import { wrap, bad, str, num, slugify, isPhone, isEmail, REPAIR_STATUSES, HttpError } from '../util.js';

const router = Router();
const adminOnly = role('admin');
const staffOrAdmin = role('admin', 'staff');

// ---------- generic CRUD for simple tables ----------
function coerce(type, v) {
  switch (type) {
    case 's': return str(v, 2000);
    case 'n': return num(v, 0);
    case 'nn': return v === '' || v == null ? null : num(v, 0); // nullable number
    case 'b': return v ? 1 : 0;
    case 'd': return v ? str(v, 10) : null; // nullable date
    case 'fk': return parseInt(v) || null;
    default: return str(v, 255);
  }
}

function crud(path, table, fields, opts = {}) {
  const list = opts.list || `SELECT * FROM ${table} ORDER BY ${opts.order || 'id DESC'}`;
  router.get(path, adminOnly, wrap(async (req, res) => res.json(await q(list))));

  router.post(path, adminOnly, wrap(async (req, res) => {
    const d = {};
    for (const [k, t] of Object.entries(fields)) if (k in req.body) d[k] = coerce(t, req.body[k]);
    if (opts.before) opts.before(d, 'create');
    const keys = Object.keys(d);
    if (!keys.length) bad('Nothing to save');
    const r = await q(`INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')})`, keys.map((k) => d[k]));
    res.json({ id: r.insertId });
  }));

  router.put(`${path}/:id`, adminOnly, wrap(async (req, res) => {
    const d = {};
    for (const [k, t] of Object.entries(fields)) if (k in req.body && k !== 'slug') d[k] = coerce(t, req.body[k]);
    if (opts.before) opts.before(d, 'update');
    const keys = Object.keys(d);
    if (!keys.length) bad('Nothing to save');
    await q(`UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`, [...keys.map((k) => d[k]), req.params.id]);
    res.json({ ok: true });
  }));

  router.delete(`${path}/:id`, adminOnly, wrap(async (req, res) => {
    await q(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]);
    res.json({ ok: true });
  }));
}

const needName = (d) => {
  if ('name' in d && d.name.length < 2) bad('Please enter a name');
};
const withSlug = (d, mode) => {
  needName(d);
  if (mode === 'create') d.slug = slugify(d.name || '') || crypto.randomBytes(4).toString('hex');
};

crud('/categories', 'categories', { section: 's', name: 's', slug: 's', sort_order: 'n', is_active: 'b' }, {
  order: 'section, sort_order, id',
  before: (d, mode) => {
    if (mode === 'create' && !d.section) bad('Please choose a section');
    withSlug(d, mode);
  },
});

crud('/services', 'services', { name: 's', slug: 's', device_type: 's', starting_price: 'nn', description: 's', sort_order: 'n', is_active: 'b' }, {
  order: 'sort_order, id',
  before: (d, mode) => {
    withSlug(d, mode);
    if ('device_type' in d && !['mobile', 'laptop', 'both'].includes(d.device_type)) bad('Device type must be mobile, laptop or both');
  },
});

crud('/ads', 'ads', { text: 's', sort_order: 'n', is_active: 'b' }, {
  order: 'sort_order, id',
  before: (d) => {
    if ('text' in d && !d.text) bad('Please enter the advertisement text');
    if ('text' in d) d.text = d.text.slice(0, 160);
  },
});

crud('/banners', 'banners', { title: 's', subtitle: 's', image: 's', link: 's', button_text: 's', sort_order: 'n', is_active: 'b' }, {
  order: 'sort_order, id',
  before: (d) => {
    if ('title' in d && !d.title) bad('Please enter a banner title');
    if ('link' in d && d.link && !/^(\/|https?:\/\/)/.test(d.link)) bad('The link must start with / or https://');
  },
});

crud('/coupons', 'coupons', { code: 's', type: 's', value: 'n', min_order: 'n', expires_at: 'd', is_active: 'b' }, {
  before: (d) => {
    if ('code' in d) {
      d.code = d.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (d.code.length < 3) bad('Coupon code needs at least 3 letters or numbers');
    }
    if ('type' in d && !['percent', 'flat'].includes(d.type)) bad('Coupon type must be percent or flat');
    if ('value' in d && d.value <= 0) bad('Discount value must be more than 0');
    if (d.type === 'percent' && d.value > 90) bad('Percent discount cannot be more than 90');
  },
});

crud(
  '/products',
  'products',
  { category_id: 'fk', name: 's', slug: 's', brand: 's', description: 's', price: 'n', mrp: 'nn', stock: 'n', condition_label: 's', image: 's', is_active: 'b', is_featured: 'b' },
  {
    list: 'SELECT p.*, c.name AS category_name, c.section FROM products p JOIN categories c ON c.id = p.category_id ORDER BY p.id DESC',
    before: (d, mode) => {
      if (mode === 'create') {
        if (!d.name || d.name.length < 2) bad('Please enter the product name');
        if (!d.category_id) bad('Please choose a category');
        d.slug = `${slugify(d.name)}-${crypto.randomBytes(2).toString('hex')}`;
      }
      if ('price' in d && d.price < 0) bad('Price cannot be negative');
      if ('stock' in d && d.stock < 0) bad('Stock cannot be negative');
      if (d.mrp != null && d.mrp < 0) bad('MRP cannot be negative');
    },
  }
);

// ---------- image upload (products, banners) ----------
router.post('/upload', adminOnly, upload.single('image'), wrap(async (req, res) => {
  if (!req.file) bad('Please choose an image');
  res.json({ url: publicPath(req.file) });
}));

// ---------- dashboard ----------
router.get('/stats', staffOrAdmin, wrap(async (req, res) => {
  const [o] = await q(`SELECT COUNT(*) AS total_orders,
      COALESCE(SUM(CASE WHEN payment_status = 'paid' AND order_status <> 'cancelled' THEN total END), 0) AS product_revenue,
      COALESCE(SUM(payment_status = 'pending' AND order_status <> 'cancelled'), 0) AS pending_payment
    FROM orders`);
  const [it] = await q(`SELECT COALESCE(SUM(oi.qty), 0) AS items_sold FROM order_items oi
    JOIN orders o ON o.id = oi.order_id WHERE o.payment_status = 'paid' AND o.order_status <> 'cancelled'`);
  const [p] = await q('SELECT COUNT(*) AS c, COALESCE(SUM(stock <= 2 AND is_active = 1), 0) AS low FROM products');
  const [c] = await q("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'");
  const [r] = await q(`SELECT COUNT(*) AS total,
      COALESCE(SUM(status NOT IN ('Repair Completed', 'Delivered')), 0) AS pending,
      COALESCE(SUM(status IN ('Repair Completed', 'Delivered')), 0) AS completed,
      COALESCE(SUM(CASE WHEN status IN ('Repair Completed', 'Delivered') THEN final_amount END), 0) AS repair_revenue
    FROM repairs`);
  const [s] = await q(`SELECT COUNT(*) AS total, COALESCE(SUM(status IN ('new', 'reviewing')), 0) AS open_count FROM sell_enquiries`);
  const recentOrders = await q('SELECT order_no, name, total, payment_status, order_status, created_at FROM orders ORDER BY id DESC LIMIT 6');
  const recentRepairs = await q('SELECT repair_id, name, brand, model, status, created_at FROM repairs ORDER BY id DESC LIMIT 6');
  const productRevenue = Number(o.product_revenue);
  const repairRevenue = Number(r.repair_revenue);
  res.json({
    total_sales: Number(it.items_sold),
    total_orders: Number(o.total_orders),
    pending_payment: Number(o.pending_payment),
    total_products: Number(p.c),
    low_stock: Number(p.low),
    total_customers: Number(c.c),
    pending_repairs: Number(r.pending),
    completed_repairs: Number(r.completed),
    total_repairs: Number(r.total),
    sell_enquiries: Number(s.total),
    sell_open: Number(s.open_count),
    product_revenue: productRevenue,
    repair_revenue: repairRevenue,
    total_revenue: productRevenue + repairRevenue,
    recent_orders: recentOrders,
    recent_repairs: recentRepairs,
  });
}));

router.get('/reports', adminOnly, wrap(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days) || 30, 1), 365);
  const daily = await q(
    `SELECT DATE(created_at) AS day, COUNT(*) AS orders, SUM(total) AS revenue FROM orders
     WHERE payment_status = 'paid' AND order_status <> 'cancelled' AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
     GROUP BY DATE(created_at) ORDER BY day`, [days]);
  const top = await q(
    `SELECT oi.name, SUM(oi.qty) AS qty, SUM(oi.qty * oi.price) AS revenue FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.payment_status = 'paid' AND o.order_status <> 'cancelled' AND o.created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
     GROUP BY oi.name ORDER BY revenue DESC LIMIT 10`, [days]);
  const repairs = await q(
    `SELECT status, COUNT(*) AS count FROM repairs WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY) GROUP BY status`, [days]);
  const repairMoney = await q(
    `SELECT COUNT(*) AS jobs, COALESCE(SUM(final_amount), 0) AS revenue FROM repairs
     WHERE status IN ('Repair Completed', 'Delivered') AND created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)`, [days]);
  res.json({ days, daily, top, repairs, repair_jobs: Number(repairMoney[0].jobs), repair_revenue: Number(repairMoney[0].revenue) });
}));

// ---------- orders ----------
router.get('/orders', staffOrAdmin, wrap(async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.status) { where.push('order_status = ?'); params.push(str(req.query.status, 20)); }
  if (req.query.payment) { where.push('payment_status = ?'); params.push(str(req.query.payment, 20)); }
  const s = str(req.query.q, 60);
  if (s) { where.push('(order_no LIKE ? OR name LIKE ? OR phone LIKE ?)'); params.push(`%${s}%`, `%${s}%`, `%${s}%`); }
  const rows = await q(`SELECT * FROM orders ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC LIMIT 300`, params);
  if (rows.length) {
    const items = await q('SELECT order_id, name, price, qty FROM order_items WHERE order_id IN (?)', [rows.map((r) => r.id)]);
    for (const r of rows) { r.items = items.filter((i) => i.order_id === r.id); delete r.razorpay_order_id; }
  }
  res.json(rows);
}));

const ORDER_STATUS = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
const PAY_STATUS = ['pending', 'paid', 'failed', 'refunded'];

router.put('/orders/:id', staffOrAdmin, wrap(async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!rows.length) throw new HttpError(404, 'Order not found');
    const old = rows[0];
    const os = 'order_status' in req.body ? str(req.body.order_status, 20) : old.order_status;
    const ps = 'payment_status' in req.body ? str(req.body.payment_status, 20) : old.payment_status;
    if (!ORDER_STATUS.includes(os)) bad('Invalid order status');
    if (!PAY_STATUS.includes(ps)) bad('Invalid payment status');
    const note = 'tracking_note' in req.body ? str(req.body.tracking_note, 500) : old.tracking_note;
    await conn.query('UPDATE orders SET order_status = ?, payment_status = ?, tracking_note = ? WHERE id = ?', [os, ps, note, old.id]);
    // Put stock back when an order is cancelled, take it again if it is reopened
    if (os === 'cancelled' && old.order_status !== 'cancelled') {
      await conn.query('UPDATE products p JOIN order_items oi ON oi.product_id = p.id SET p.stock = p.stock + oi.qty WHERE oi.order_id = ?', [old.id]);
    } else if (os !== 'cancelled' && old.order_status === 'cancelled') {
      await conn.query('UPDATE products p JOIN order_items oi ON oi.product_id = p.id SET p.stock = GREATEST(p.stock - oi.qty, 0) WHERE oi.order_id = ?', [old.id]);
    }
    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

// ---------- repairs ----------
router.get('/repairs', staffOrAdmin, wrap(async (req, res) => {
  const where = [];
  const params = [];
  if (req.query.status) { where.push('status = ?'); params.push(str(req.query.status, 40)); }
  const s = str(req.query.q, 60);
  if (s) { where.push('(repair_id LIKE ? OR name LIKE ? OR phone LIKE ? OR model LIKE ?)'); params.push(`%${s}%`, `%${s}%`, `%${s}%`, `%${s}%`); }
  res.json(await q(`SELECT * FROM repairs ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC LIMIT 300`, params));
}));

router.put('/repairs/:id', staffOrAdmin, wrap(async (req, res) => {
  const rows = await q('SELECT * FROM repairs WHERE id = ?', [req.params.id]);
  if (!rows.length) throw new HttpError(404, 'Repair not found');
  const old = rows[0];
  const status = 'status' in req.body ? str(req.body.status, 40) : old.status;
  if (!REPAIR_STATUSES.includes(status)) bad('Invalid repair status');
  const estimate = 'estimate' in req.body ? (req.body.estimate === '' || req.body.estimate == null ? null : num(req.body.estimate)) : old.estimate;
  const finalAmount = 'final_amount' in req.body ? (req.body.final_amount === '' || req.body.final_amount == null ? null : num(req.body.final_amount)) : old.final_amount;
  const adminNote = 'admin_note' in req.body ? str(req.body.admin_note, 1000) : old.admin_note;
  const publicNote = 'public_note' in req.body ? str(req.body.public_note, 500) : old.public_note;
  await q('UPDATE repairs SET status = ?, estimate = ?, final_amount = ?, admin_note = ?, public_note = ? WHERE id = ?',
    [status, estimate, finalAmount, adminNote, publicNote, old.id]);
  if (status !== old.status) {
    await q('INSERT INTO repair_log (repair_id, status, note) VALUES (?, ?, ?)', [old.id, status, publicNote || null]);
  }
  res.json({ ok: true });
}));

// ---------- sell-your-device enquiries ----------
const SELL_STATUS = ['new', 'reviewing', 'offered', 'accepted', 'rejected', 'purchased'];
router.get('/sell', staffOrAdmin, wrap(async (req, res) => {
  const rows = await q('SELECT * FROM sell_enquiries ORDER BY id DESC LIMIT 300');
  for (const r of rows) {
    try { r.photos = JSON.parse(r.photos || '[]'); } catch { r.photos = []; }
  }
  res.json(rows);
}));
router.put('/sell/:id', staffOrAdmin, wrap(async (req, res) => {
  const status = str(req.body.status, 20);
  if (!SELL_STATUS.includes(status)) bad('Invalid status');
  const offered = req.body.offered_price === '' || req.body.offered_price == null ? null : num(req.body.offered_price);
  await q('UPDATE sell_enquiries SET status = ?, offered_price = ?, admin_note = ? WHERE id = ?',
    [status, offered, str(req.body.admin_note, 1000), req.params.id]);
  res.json({ ok: true });
}));

// ---------- customers ----------
router.get('/customers', adminOnly, wrap(async (req, res) => {
  res.json(await q(
    `SELECT u.id, u.name, u.email, u.phone, u.created_at,
       (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders,
       (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.user_id = u.id AND o.payment_status = 'paid' AND o.order_status <> 'cancelled') AS spent,
       (SELECT COUNT(*) FROM repairs r WHERE r.user_id = u.id OR r.phone = u.phone) AS repairs
     FROM users u WHERE u.role = 'customer' ORDER BY u.id DESC LIMIT 500`));
}));

// ---------- reviews ----------
router.get('/reviews', adminOnly, wrap(async (req, res) => {
  res.json(await q(
    `SELECT r.*, p.name AS product_name FROM reviews r LEFT JOIN products p ON p.id = r.product_id ORDER BY r.id DESC LIMIT 300`));
}));
router.put('/reviews/:id', adminOnly, wrap(async (req, res) => {
  await q('UPDATE reviews SET is_approved = ? WHERE id = ?', [req.body.is_approved ? 1 : 0, req.params.id]);
  res.json({ ok: true });
}));
router.delete('/reviews/:id', adminOnly, wrap(async (req, res) => {
  await q('DELETE FROM reviews WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}));

// ---------- website settings ----------
const SETTING_KEYS = [
  'shop_name', 'tagline', 'phone', 'whatsapp', 'email', 'address', 'maps_link', 'open_hours', 'service_areas',
  'upi_id', 'upi_name', 'delivery_charge', 'free_delivery_above', 'seo_description',
];
router.get('/settings', adminOnly, wrap(async (req, res) => {
  const rows = await q('SELECT k, v FROM settings');
  const out = {};
  for (const r of rows) out[r.k] = r.v;
  res.json(out);
}));
router.put('/settings', adminOnly, wrap(async (req, res) => {
  for (const k of SETTING_KEYS) {
    if (!(k in req.body)) continue;
    const v = str(req.body[k], 1000);
    if (k === 'whatsapp' && v && !/^\d{10,15}$/.test(v)) bad('WhatsApp number must be digits only, with country code (for example 919773062152)');
    if (['delivery_charge', 'free_delivery_above'].includes(k) && v && !(Number(v) >= 0)) bad('Delivery amounts must be numbers');
    await q('INSERT INTO settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [k, v]);
  }
  res.json({ ok: true });
}));

// ---------- staff accounts ----------
router.get('/staff', adminOnly, wrap(async (req, res) => {
  res.json(await q("SELECT id, name, email, phone, role, created_at FROM users WHERE role IN ('admin', 'staff') ORDER BY id"));
}));
router.post('/staff', adminOnly, wrap(async (req, res) => {
  const name = str(req.body.name, 100);
  const email = str(req.body.email, 150).toLowerCase();
  const phone = str(req.body.phone, 15);
  const password = String(req.body.password || '');
  if (name.length < 2) bad('Please enter the name');
  if (!isEmail(email)) bad('Please enter a valid email');
  if (!isPhone(phone)) bad('Please enter a valid 10-digit mobile number');
  if (password.length < 8) bad('Password must be at least 8 characters');
  const exists = await q('SELECT id FROM users WHERE email = ?', [email]);
  if (exists.length) throw new HttpError(409, 'This email is already registered');
  await q("INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'staff')", [name, email, phone, await bcrypt.hash(password, 10)]);
  res.json({ ok: true });
}));
router.delete('/staff/:id', adminOnly, wrap(async (req, res) => {
  await q("DELETE FROM users WHERE id = ? AND role = 'staff'", [req.params.id]);
  res.json({ ok: true });
}));

export default router;
