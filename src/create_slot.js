// src/create_slot.js
require('dotenv').config();
const pool = require('./db');

(async () => {
  try {
    // create a new slot for test: uses existing lab_test id 1 if present; otherwise errors
    const labTestId = 1; // change if needed
    const capacity = 5;
    const res = await pool.query(
      "INSERT INTO slots (lab_test_id, start_time, capacity) VALUES ($1, now() + interval '1 day' + interval '10:00:00', $2) RETURNING id, lab_test_id, start_time, capacity",
      [labTestId, capacity]
    );
    console.log('Created slot:', res.rows[0]);
  } catch (err) {
    console.error('Create slot error:', err.message);
  } finally {
    await pool.end();
  }
})();
