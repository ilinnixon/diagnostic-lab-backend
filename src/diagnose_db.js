// src/diagnose_db.js
require('dotenv').config();
const pool = require('./db');

(async () => {
  try {
    console.log('--- DB DIAGNOSTIC REPORT ---');
    // All slots with capacities
    const slots = await pool.query('SELECT id, lab_test_id, start_time, capacity, created_at FROM slots ORDER BY id');
    console.log('Slots:');
    if (slots.rowCount === 0) {
      console.log('  (no slots found)');
    } else {
      slots.rows.forEach(s => {
        console.log(`  id=${s.id} lab_test_id=${s.lab_test_id} start_time=${s.start_time.toISOString()} capacity=${s.capacity}`);
      });
    }

    // Confirmed bookings per slot
    const perSlot = await pool.query(`
      SELECT s.id as slot_id, s.capacity, COUNT(b.*) FILTER (WHERE b.status='CONFIRMED') AS confirmed_count,
             COUNT(b.*) AS total_bookings
      FROM slots s
      LEFT JOIN bookings b ON b.slot_id = s.id
      GROUP BY s.id, s.capacity
      ORDER BY s.id;
    `);
    console.log('\nConfirmed bookings per slot:');
    if (perSlot.rowCount === 0) console.log('  (no slots)');
    else perSlot.rows.forEach(r => {
      console.log(`  slot ${r.slot_id}: capacity=${r.capacity} confirmed=${r.confirmed_count} total_bookings=${r.total_bookings}`);
    });

    // Total bookings table-wide
    const tot = await pool.query(`SELECT COUNT(*)::int as total_all, COUNT(*) FILTER (WHERE status='CONFIRMED')::int as total_confirmed FROM bookings`);
    console.log(`\nTotal bookings table-wide: ${tot.rows[0].total_all} (confirmed: ${tot.rows[0].total_confirmed})`);

    // Show latest 50 bookings
    const latest = await pool.query(`
      SELECT id, slot_id, status, user_meta, created_at
      FROM bookings
      ORDER BY created_at DESC
      LIMIT 50
    `);
    console.log('\nLatest 50 bookings (most recent first):');
    if (latest.rowCount === 0) console.log('  (no bookings)');
    else latest.rows.forEach(b => {
      console.log(`  id=${b.id} slot=${b.slot_id} status=${b.status} at=${b.created_at.toISOString()} user_meta=${JSON.stringify(b.user_meta)}`);
    });

    console.log('\\n--- END DIAGNOSTIC REPORT ---');
  } catch (err) {
    console.error('Diagnostic error:', err.message);
  } finally {
    await pool.end();
  }
})();
