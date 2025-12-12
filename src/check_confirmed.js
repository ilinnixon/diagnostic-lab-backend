// src/check_confirmed.js
require('dotenv').config();
const pool = require('./db');

const slotId = Number(process.argv[2] || 1);

(async () => {
  try {
    const res = await pool.query('SELECT COUNT(*)::int as cnt FROM bookings WHERE slot_id = $1 AND status = $2', [slotId, 'CONFIRMED']);
    console.log('Confirmed count for slot', slotId, ':', res.rows[0].cnt);
  } catch (err) {
    console.error('Error checking DB:', err.message);
  } finally {
    await pool.end();
  }
})();
