import { Router } from 'express';
import crypto from 'node:crypto';
import { q } from '../db.js';
import { auth } from '../middleware/auth.js';
import { wrap, bad, str, isPhone, yymmdd, HttpError } from '../util.js';

const router = Router();

router.post(
  '/',
  auth(false),
  wrap(async (req, res) => {
    const b = req.body;
    const name = str(b.name, 100);
    const phone = str(b.phone, 15);
    const category = b.device_category === 'Laptop' ? 'Laptop' : b.device_category === 'Mobile' ? 'Mobile' : '';
    const brand = str(b.brand, 60);
    const model = str(b.model, 80);
    const problem = str(b.problem, 120);
    const description = str(b.description, 1000);
    const imei = str(b.imei, 40);
    const address = str(b.address, 500);
    const mode = b.service_mode === 'pickup' ? 'pickup' : 'shop';
    const date = str(b.preferred_date, 10);

    if (name.length < 2) bad('Please enter your name');
    if (!isPhone(phone)) bad('Please enter a valid 10-digit mobile number');
    if (!category) bad('Please choose Mobile or Laptop');
    if (!brand || !model) bad('Please enter the brand and model');
    if (!problem) bad('Please choose the problem');
    if (imei && !/^[A-Za-z0-9\- ]{5,40}$/.test(imei)) bad('IMEI or serial number looks wrong');
    if (mode === 'pickup' && address.length < 10) bad('Please enter your address for pickup');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) bad('Please choose a preferred date');
    const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10); // India date
    if (date < today) bad('The preferred date cannot be in the past');

    let repairId = '';
    for (let tries = 0; tries < 5; tries++) {
      repairId = `AR${yymmdd()}${crypto.randomInt(1000, 9999)}`;
      const exists = await q('SELECT id FROM repairs WHERE repair_id = ?', [repairId]);
      if (!exists.length) break;
      if (tries === 4) throw new HttpError(500, 'Could not create a repair ID. Please try again.');
    }

    const r = await q(
      `INSERT INTO repairs (repair_id, user_id, name, phone, device_category, brand, model, problem, description, imei, address, service_mode, preferred_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Booking Received')`,
      [repairId, req.user ? req.user.id : null, name, phone, category, brand, model, problem, description, imei || null, address, mode, date]
    );
    await q("INSERT INTO repair_log (repair_id, status, note) VALUES (?, 'Booking Received', 'We received your booking')", [r.insertId]);
    res.json({ repair_id: repairId });
  })
);

// Customer checks status with repair ID + phone number
router.post(
  '/track',
  wrap(async (req, res) => {
    const repairId = str(req.body.repair_id, 30).toUpperCase();
    const phone = str(req.body.phone, 15);
    const rows = await q(
      'SELECT id, repair_id, device_category, brand, model, problem, service_mode, preferred_date, status, estimate, public_note, created_at FROM repairs WHERE repair_id = ? AND phone = ?',
      [repairId, phone]
    );
    if (!rows.length) throw new HttpError(404, 'No repair found. Please check the repair ID and the mobile number you gave.');
    const repair = rows[0];
    repair.log = await q('SELECT status, note, created_at FROM repair_log WHERE repair_id = ? ORDER BY id', [repair.id]);
    delete repair.id;
    res.json(repair);
  })
);

router.get(
  '/mine',
  auth(true),
  wrap(async (req, res) => {
    res.json(await q(
      'SELECT repair_id, device_category, brand, model, problem, status, estimate, created_at FROM repairs WHERE user_id = ? ORDER BY id DESC LIMIT 100',
      [req.user.id]
    ));
  })
);

export default router;
