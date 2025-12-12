// src/list_bookings.js
require('dotenv').config();
const pool = require('./db');

const slotId = Number(process.argv[2] || 1);

(async () => {
  try {
    const res = await pool.query(`
      SELECT id, status, user_meta, created_at, updated_at
      FROM bookings
      WHERE slot_id = $1
      ORDER BY created_at ASC
      LIMIT 500
    `, [slotId]);

    console.log('Total bookings fetched:', res.rowCount);
    res.rows.forEach((r, idx) => {
      console.log(idx+1, r);
    });
  } catch (err) {
    console.error('Error listing bookings:', err.message);
  } finally {
    await pool.end();
  }
})();
