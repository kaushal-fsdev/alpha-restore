import { Router } from 'express';
import crypto from 'node:crypto';
import { pool, q } from '../db.js';
import { auth } from '../middleware/auth.js';
import { wrap, bad, str, num, isPhone, yymmdd, getSettings, applyCoupon, HttpError } from '../util.js';

const router = Router();

async function loadOrder(orderNo, user) {
  const rows = await q('SELECT * FROM orders WHERE order_no = ?', [orderNo]);
  if (!rows.length) throw new HttpError(404, 'Order not found');
  const order = rows[0];
  if (order.user_id !== user.id && !['admin', 'staff'].includes(user.role)) throw new HttpError(404, 'Order not found');
  return order;
}

router.post(
  '/',
  auth(true),
  wrap(async (req, res) => {
    const b = req.body;
    const rawItems = Array.isArray(b.items) ? b.items : [];
    if (!rawItems.length || rawItems.length > 30) bad('Your cart is empty');

    const name = str(b.name, 100);
    const phone = str(b.phone, 15);
    const address = str(b.address, 500);
    const delivery = b.delivery_type === 'delivery' ? 'delivery' : 'pickup';
    const method = b.payment_method === 'online' ? 'online' : 'upi';
    if (name.length < 2) bad('Please enter your name');
    if (!isPhone(phone)) bad('Please enter a valid 10-digit mobile number');
    if (delivery === 'delivery' && address.length < 10) bad('Please enter your full delivery address');
    if (method === 'online' && !(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET))
      bad('Online payment is not available right now. Please choose UPI.');

    // Merge duplicate products
    const wanted = new Map();
    for (const it of rawItems) {
      const pid = parseInt(it.product_id);
      const qty = parseInt(it.qty);
      if (!pid || !qty || qty < 1 || qty > 20) bad('A cart item is not valid');
      wanted.set(pid, (wanted.get(pid) || 0) + qty);
    }

    const settings = await getSettings();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      let subtotal = 0;
      const lines = [];
      for (const [pid, qty] of wanted) {
        const [rows] = await conn.query('SELECT id, name, price, stock FROM products WHERE id = ? AND is_active = 1 FOR UPDATE', [pid]);
        if (!rows.length) bad('A product in your cart is no longer available');
        const p = rows[0];
        if (p.stock < qty) bad(p.stock > 0 ? `Only ${p.stock} left of ${p.name}` : `${p.name} is out of stock`);
        subtotal += Number(p.price) * qty;
        lines.push({ p, qty });
      }

      const { coupon, discount } = await applyCoupon(b.coupon_code, subtotal);
      const afterDiscount = subtotal - discount;
      const freeAbove = num(settings.free_delivery_above, 0);
      const charge = delivery === 'delivery' && !(freeAbove > 0 && afterDiscount >= freeAbove) ? num(settings.delivery_charge, 0) : 0;
      const total = afterDiscount + charge;

      const orderNo = `ORD${yymmdd()}${crypto.randomInt(10000, 99999)}`;
      const [ins] = await conn.query(
        `INSERT INTO orders (order_no, user_id, name, phone, address, delivery_type, subtotal, discount, delivery_charge, total, coupon_code, payment_method)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderNo, req.user.id, name, phone, address, delivery, subtotal, discount, charge, total, coupon ? coupon.code : null, method]
      );
      for (const { p, qty } of lines) {
        await conn.query('INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)', [ins.insertId, p.id, p.name, p.price, qty]);
        await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, p.id]);
      }
      await conn.commit();
      res.json({ order_no: orderNo, total, payment_method: method });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  })
);

router.get(
  '/mine',
  auth(true),
  wrap(async (req, res) => {
    const orders = await q('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100', [req.user.id]);
    if (orders.length) {
      const items = await q('SELECT order_id, name, price, qty FROM order_items WHERE order_id IN (?)', [orders.map((o) => o.id)]);
      for (const o of orders) o.items = items.filter((i) => i.order_id === o.id);
    }
    res.json(orders);
  })
);

router.get(
  '/:orderNo',
  auth(true),
  wrap(async (req, res) => {
    const order = await loadOrder(req.params.orderNo, req.user);
    order.items = await q('SELECT name, price, qty FROM order_items WHERE order_id = ?', [order.id]);
    delete order.razorpay_order_id;
    res.json(order);
  })
);

// Customer submits their UPI transaction reference after paying
router.put(
  '/:orderNo/payment-ref',
  auth(true),
  wrap(async (req, res) => {
    const order = await loadOrder(req.params.orderNo, req.user);
    const ref = str(req.body.payment_ref, 60);
    if (ref.length < 6) bad('Please enter the UPI transaction ID (UTR) from your payment app');
    if (order.payment_status === 'paid') bad('This order is already marked as paid');
    await q('UPDATE orders SET payment_ref = ? WHERE id = ?', [ref, order.id]);
    res.json({ ok: true });
  })
);

// ---- Razorpay (optional) ----
router.post(
  '/:orderNo/razorpay',
  auth(true),
  wrap(async (req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !secret) bad('Online payment is not set up');
    const order = await loadOrder(req.params.orderNo, req.user);
    if (order.payment_status === 'paid') bad('This order is already paid');
    const r = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${keyId}:${secret}`).toString('base64'),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount: Math.round(Number(order.total) * 100), currency: 'INR', receipt: order.order_no }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new HttpError(502, 'The payment service is not responding. Please try UPI.');
    await q('UPDATE orders SET razorpay_order_id = ? WHERE id = ?', [data.id, order.id]);
    res.json({ key: keyId, order_id: data.id, amount: data.amount, currency: 'INR' });
  })
);

router.post(
  '/:orderNo/razorpay/verify',
  auth(true),
  wrap(async (req, res) => {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const order = await loadOrder(req.params.orderNo, req.user);
    const paymentId = str(req.body.razorpay_payment_id, 80);
    const signature = str(req.body.razorpay_signature, 200);
    if (!order.razorpay_order_id || !paymentId || !signature) bad('Payment details are missing');
    const expected = crypto.createHmac('sha256', secret).update(`${order.razorpay_order_id}|${paymentId}`).digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) bad('We could not verify this payment');
    await q("UPDATE orders SET payment_status = 'paid', payment_ref = ?, order_status = 'confirmed' WHERE id = ?", [paymentId, order.id]);
    res.json({ ok: true });
  })
);

export default router;
