// Public catalogue: categories, services, products, ads, banners, settings, reviews, coupons
import { Router } from 'express';
import { q } from '../db.js';
import { auth } from '../middleware/auth.js';
import { wrap, bad, str, num, getSettings, applyCoupon, HttpError } from '../util.js';

const router = Router();

router.get(
  '/settings',
  wrap(async (req, res) => {
    const s = await getSettings();
    delete s.admin_notes;
    s.online_payments = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET ? '1' : '0';
    res.json(s);
  })
);

router.get('/categories', wrap(async (req, res) => {
  res.json(await q('SELECT id, section, name, slug FROM categories WHERE is_active = 1 ORDER BY sort_order, id'));
}));

router.get('/services', wrap(async (req, res) => {
  res.json(await q('SELECT id, name, slug, device_type, starting_price, description FROM services WHERE is_active = 1 ORDER BY sort_order, id'));
}));

router.get('/ads', wrap(async (req, res) => {
  res.json(await q('SELECT id, text FROM ads WHERE is_active = 1 ORDER BY sort_order, id'));
}));

router.get('/banners', wrap(async (req, res) => {
  res.json(await q('SELECT id, title, subtitle, image, link, button_text FROM banners WHERE is_active = 1 ORDER BY sort_order, id'));
}));

router.get(
  '/products',
  wrap(async (req, res) => {
    const where = ['p.is_active = 1', 'c.is_active = 1'];
    const params = [];
    const s = str(req.query.q, 80);
    if (s) {
      where.push('(p.name LIKE ? OR p.brand LIKE ? OR p.description LIKE ?)');
      params.push(`%${s}%`, `%${s}%`, `%${s}%`);
    }
    if (req.query.category) {
      where.push('c.slug = ?');
      params.push(str(req.query.category, 80));
    }
    if (req.query.section) {
      where.push('c.section = ?');
      params.push(str(req.query.section, 60));
    }
    if (req.query.featured === '1') where.push('p.is_featured = 1');
    const min = num(req.query.min, 0);
    const max = num(req.query.max, 0);
    if (min > 0) {
      where.push('p.price >= ?');
      params.push(min);
    }
    if (max > 0) {
      where.push('p.price <= ?');
      params.push(max);
    }
    const sorts = { newest: 'p.id DESC', price_asc: 'p.price ASC', price_desc: 'p.price DESC', name: 'p.name ASC' };
    const order = sorts[req.query.sort] || sorts.newest;
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 48);
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const base = `FROM products p JOIN categories c ON c.id = p.category_id WHERE ${where.join(' AND ')}`;

    const [{ total }] = await q(`SELECT COUNT(*) AS total ${base}`, params);
    const items = await q(
      `SELECT p.id, p.name, p.slug, p.brand, p.price, p.mrp, p.stock, p.condition_label, p.image, p.is_featured,
              c.name AS category_name, c.slug AS category_slug, c.section,
              (SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = p.id AND r.is_approved = 1) AS rating,
              (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id AND r.is_approved = 1) AS review_count
       ${base} ORDER BY ${order} LIMIT ? OFFSET ?`,
      [...params, limit, (page - 1) * limit]
    );
    res.json({ items, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
  })
);

router.get(
  '/products/:slug',
  wrap(async (req, res) => {
    const rows = await q(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug, c.section
       FROM products p JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? AND p.is_active = 1`,
      [req.params.slug]
    );
    if (!rows.length) throw new HttpError(404, 'Product not found');
    const product = rows[0];
    const reviews = await q(
      'SELECT id, name, rating, comment, created_at FROM reviews WHERE product_id = ? AND is_approved = 1 ORDER BY id DESC LIMIT 20',
      [product.id]
    );
    const related = await q(
      `SELECT id, name, slug, brand, price, mrp, stock, condition_label, image
       FROM products WHERE category_id = ? AND id <> ? AND is_active = 1 ORDER BY id DESC LIMIT 4`,
      [product.category_id, product.id]
    );
    res.json({ product, reviews, related });
  })
);

// Latest approved reviews (shop reviews and product reviews) for the home page
router.get('/reviews', wrap(async (req, res) => {
  res.json(await q(
    `SELECT r.id, r.name, r.rating, r.comment, r.created_at, p.name AS product_name
     FROM reviews r LEFT JOIN products p ON p.id = r.product_id
     WHERE r.is_approved = 1 ORDER BY r.id DESC LIMIT 6`
  ));
}));

router.post(
  '/reviews',
  auth(true),
  wrap(async (req, res) => {
    const rating = parseInt(req.body.rating);
    const comment = str(req.body.comment, 1000);
    const productId = req.body.product_id ? parseInt(req.body.product_id) : null;
    if (!(rating >= 1 && rating <= 5)) bad('Please choose a rating from 1 to 5');
    if (comment.length < 3) bad('Please write a short review');
    if (productId) {
      const p = await q('SELECT id FROM products WHERE id = ?', [productId]);
      if (!p.length) bad('Product not found');
    }
    const u = await q('SELECT name FROM users WHERE id = ?', [req.user.id]);
    await q('INSERT INTO reviews (product_id, user_id, name, rating, comment) VALUES (?, ?, ?, ?, ?)', [
      productId, req.user.id, u[0].name, rating, comment,
    ]);
    res.json({ ok: true, message: 'Thank you! Your review will appear after we approve it.' });
  })
);

router.post(
  '/coupons/validate',
  wrap(async (req, res) => {
    const subtotal = num(req.body.subtotal, 0);
    const { coupon, discount } = await applyCoupon(req.body.code, subtotal);
    if (!coupon) bad('Enter a coupon code');
    res.json({ code: coupon.code, discount });
  })
);

export default router;
