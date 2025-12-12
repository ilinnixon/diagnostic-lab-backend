// src/routes/labs.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * GET /labs
 * Returns list of labs
 */
router.get('/', async (req, res) => {
  try {
    const r = await pool.query('SELECT id, name, location FROM labs ORDER BY id');
    return res.json(r.rows);
  } catch (err) {
    console.error('GET /labs error', err);
    return res.status(500).json({ error: err.message });
  }
});

/**
 * GET /lab-tests/:id/slots
 * Returns slots for a given lab_test id with availability (capacity - confirmed)
 */
router.get('/lab-tests/:id/slots', async (req, res) => {
  const testId = Number(req.params.id);
  if (!testId) return res.status(400).json({ error: 'invalid test id' });

  try {
    const r = await pool.query(`
      SELECT s.id, s.start_time, s.capacity,
             COALESCE(b.confirmed_count,0)::int AS confirmed_count,
             (s.capacity - COALESCE(b.confirmed_count,0)::int) AS available
      FROM slots s
      LEFT JOIN (
        SELECT slot_id, COUNT(*) FILTER (WHERE status='CONFIRMED')::int AS confirmed_count
        FROM bookings
        GROUP BY slot_id
      ) b ON b.slot_id = s.id
      WHERE s.lab_test_id = $1
      ORDER BY s.start_time
    `, [testId]);

    return res.json(r.rows);
  } catch (err) {
    console.error('GET /lab-tests/:id/slots error', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
