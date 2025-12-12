// src/routes/slots.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: 'invalid id' });

  try {
    const r = await pool.query(`
      SELECT s.id, s.lab_test_id, s.start_time, s.capacity,
             COALESCE(b.confirmed_count,0)::int AS confirmed_count,
             (s.capacity - COALESCE(b.confirmed_count,0)::int) AS available
      FROM slots s
      LEFT JOIN (
        SELECT slot_id, COUNT(*) FILTER (WHERE status='CONFIRMED')::int AS confirmed_count
        FROM bookings
        GROUP BY slot_id
      ) b ON b.slot_id = s.id
      WHERE s.id = $1
      LIMIT 1
    `, [id]);

    if (r.rowCount === 0) return res.status(404).json({ error: 'slot not found' });
    return res.json(r.rows[0]);
  } catch (err) {
    console.error('GET /slots/:id error', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
