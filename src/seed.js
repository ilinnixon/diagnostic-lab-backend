// src/seed.js
require('dotenv').config();
const pool = require('./db');

(async () => {
  try {
    await pool.query('BEGIN');

    const labRes = await pool.query(
      'INSERT INTO labs (name, location) VALUES ($1,$2) RETURNING id, name',
      ['City Diagnostics', 'MG Road']
    );
    const lab = labRes.rows[0];

    const testRes = await pool.query(
      'INSERT INTO lab_tests (lab_id, name, duration_minutes) VALUES ($1,$2,$3) RETURNING id, name',
      [lab.id, 'Complete Blood Count (CBC)', 15]
    );
    const test = testRes.rows[0];

    const slotRes = await pool.query(
      "INSERT INTO slots (lab_test_id, start_time, capacity) VALUES ($1, now() + interval '1 day' + interval '09:00:00', $2) RETURNING id, lab_test_id, start_time, capacity",
      [test.id, 5]
    );
    const slot = slotRes.rows[0];

    await pool.query('COMMIT');

    console.log('Inserted lab:', lab);
    console.log('Inserted test:', test);
    console.log('Inserted slot:', slot);
  } catch (err) {
    await pool.query('ROLLBACK').catch(()=>{});
    console.error('Seed error:', err.message);
  } finally {
    await pool.end();
  }
})();
