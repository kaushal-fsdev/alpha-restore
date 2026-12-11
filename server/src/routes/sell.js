import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { q } from '../db.js';
import { upload, publicPath, uploadDir } from '../middleware/upload.js';
import { wrap, bad, str, num, isPhone } from '../util.js';

const router = Router();

router.post(
  '/',
  upload.array('photos', 4),
  wrap(async (req, res) => {
    const files = req.files || [];
    const cleanup = () => files.forEach((f) => fs.unlink(path.join(uploadDir, f.filename), () => {}));
    try {
      const b = req.body;
      const name = str(b.name, 100);
      const phone = str(b.phone, 15);
      const deviceType = b.device_type === 'Laptop' ? 'Laptop' : 'Mobile';
      const brandModel = str(b.brand_model, 120);
      const condition = str(b.condition_text, 40);
      const storage = str(b.storage_ram, 60);
      const expected = num(b.expected_price, 0);
      const location = str(b.location, 120);
      const notes = str(b.notes, 1000);

      if (name.length < 2) bad('Please enter your name');
      if (!isPhone(phone)) bad('Please enter a valid 10-digit mobile number');
      if (!brandModel) bad('Please enter the brand and model');
      if (!condition) bad('Please choose the condition');
      if (!location) bad('Please enter your city or area');
      if (expected < 0 || expected > 1000000) bad('Please enter a valid expected price');

      await q(
        `INSERT INTO sell_enquiries (name, phone, device_type, brand_model, condition_text, storage_ram, expected_price, location, notes, photos)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [name, phone, deviceType, brandModel, condition, storage, expected || null, location, notes, JSON.stringify(files.map(publicPath))]
      );
      res.json({ ok: true });
    } catch (err) {
      cleanup();
      throw err;
    }
  })
);

export default router;
