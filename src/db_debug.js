// src/db_debug.js
require('dotenv').config();
const pool = require('./db');

(async () => {
  try {
    console.log('=== DB DEBUG ===');

    // Connection info
    const dbInfo = await pool.query("SELECT current_database() AS db, current_user AS user, current_schema()");
    console.log('Connection:', dbInfo.rows[0]);

    const sp = await pool.query("SHOW search_path");
    console.log('search_path:', sp.rows[0].search_path);

    // List all schemas
    const schemas = await pool.query("SELECT schema_name FROM information_schema.schemata ORDER BY schema_name");
    console.log('\nSchemas (first 40):');
    schemas.rows.slice(0,40).forEach(s => console.log(' ', s.schema_name));

    // List tables across all schemas that match our names
    const objects = await pool.query(`
      SELECT table_schema, table_name
      FROM information_schema.tables
      WHERE table_name IN ('labs','lab_tests','slots','bookings')
      ORDER BY table_schema, table_name;
    `);
    console.log('\nFound tables (schema.table):');
    if (objects.rowCount === 0) {
      console.log('  (none of labs, lab_tests, slots, bookings found in information_schema.tables)');
    } else {
      objects.rows.forEach(r => console.log(' ', r.table_schema + '.' + r.table_name));
    }

    // Check pg_class directly for any relation named labs
    const pg = await pool.query(`
      SELECT nspname AS schema, relname AS name, relkind
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE relname = 'labs'
      ORDER BY nspname;
    `);
    console.log('\npg_class entries named "labs":');
    if (pg.rowCount === 0) console.log('  (none)');
    else pg.rows.forEach(r => console.log(' ', r.schema, r.name, r.relkind));

    // Show counts per schema.table for those names (if present)
    for (const tbl of ['labs','lab_tests','slots','bookings']) {
      const q = await pool.query(`
        SELECT table_schema, table_name,
               (SELECT COUNT(*) FROM information_schema.columns c
                WHERE c.table_schema = t.table_schema AND c.table_name = t.table_name) AS columns
        FROM information_schema.tables t
        WHERE t.table_name = $1
        ORDER BY table_schema
      `, [tbl]);
      if (q.rowCount === 0) {
        console.log(`\nNo metadata for table name "${tbl}"`);
      } else {
        console.log(`\nMetadata for "${tbl}":`);
        q.rows.forEach(r => console.log(' ', r.table_schema + '.' + r.table_name, '- columns:', r.columns));
      }
    }

    console.log('\n=== END DEBUG ===');
  } catch (err) {
    console.error('Debug error:', err);
  } finally {
    await pool.end();
  }
})();
