// src/routes/bookings.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/', async (req, res) => {
  const { slotId, userMeta } = req.body || {};
  if (!slotId) return res.status(400).json({ error: 'slotId required' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const slotQ = await client.query('SELECT id, capacity FROM slots WHERE id = $1 FOR UPDATE', [slotId]);
    if (slotQ.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Slot not found' });
    }
    const { capacity } = slotQ.rows[0];

    const cntQ = await client.query(
      'SELECT COUNT(*)::int AS cnt FROM bookings WHERE slot_id = $1 AND status = $2',
      [slotId, 'CONFIRMED']
    );
    const confirmed = parseInt(cntQ.rows[0].cnt, 10);

    if (confirmed >= capacity) {
      await client.query('ROLLBACK');
      return res.status(409).json({ status: 'FAILED', message: 'Slot full' });
    }

    const insQ = await client.query(
      `INSERT INTO bookings (slot_id, user_meta, status) VALUES ($1, $2, 'CONFIRMED') RETURNING id, created_at`,
      [slotId, userMeta || {}]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      status: 'CONFIRMED',
      bookingId: insQ.rows[0].id,
      createdAt: insQ.rows[0].created_at
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Booking error:', err);
    return res.status(500).json({ status: 'FAILED', error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
