// src/routes/admin.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * POST /admin/labs
 * body: { name, location }
 */
router.post('/labs', async (req, res) => {
  const { name, location } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const r = await pool.query(
      'INSERT INTO labs (name, location) VALUES ($1,$2) RETURNING id, name, location',
      [name, location || null]
    );
    return res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error('admin/labs error', err);
    return res.status(500).json({ error: err.message });
  }
});

/**
 * POST /admin/lab-tests
 * body: { labId, name, durationMinutes }
 */
router.post('/lab-tests', async (req, res) => {
  const { labId, name, durationMinutes } = req.body || {};
  if (!labId || !name || !durationMinutes) return res.status(400).json({ error: 'labId, name, durationMinutes required' });
  try {
    const r = await pool.query(
      'INSERT INTO lab_tests (lab_id, name, duration_minutes) VALUES ($1,$2,$3) RETURNING id, lab_id, name, duration_minutes',
      [labId, name, durationMinutes]
    );
    return res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error('admin/lab-tests error', err);
    return res.status(500).json({ error: err.message });
  }
});

/**
 * POST /admin/slots
 * body: { labTestId, startTime (ISO string), capacity }
 */
router.post('/slots', async (req, res) => {
  const { labTestId, startTime, capacity } = req.body || {};
  if (!labTestId || !startTime || !capacity) return res.status(400).json({ error: 'labTestId, startTime, capacity required' });
  try {
    const r = await pool.query(
      'INSERT INTO slots (lab_test_id, start_time, capacity) VALUES ($1, $2, $3) RETURNING id, lab_test_id, start_time, capacity',
      [labTestId, startTime, capacity]
    );
    return res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error('admin/slots error', err);
    return res.status(500).json({ error: err.message });
  }
});

/**
 * GET /admin/slots
 * Optional query: ?labTestId=#
 * returns slots with confirmed_count
 */
router.get('/slots', async (req, res) => {
  const labTestId = req.query.labTestId ? Number(req.query.labTestId) : null;
  try {
    const rows = await pool.query(`
      SELECT s.id, s.lab_test_id, s.start_time, s.capacity,
             COALESCE(b.confirmed_count,0)::int AS confirmed_count
      FROM slots s
      LEFT JOIN (
        SELECT slot_id, COUNT(*) FILTER (WHERE status='CONFIRMED')::int AS confirmed_count
        FROM bookings
        GROUP BY slot_id
      ) b ON b.slot_id = s.id
      ${labTestId ? 'WHERE s.lab_test_id = $1' : ''}
      ORDER BY s.start_time
    `, labTestId ? [labTestId] : []);
    return res.json(rows.rows);
  } catch (err) {
    console.error('admin/get slots error', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
