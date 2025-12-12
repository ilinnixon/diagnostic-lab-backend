// src/run_migrations.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./db');

async function runFile(filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  console.log('Running', filePath);
  try {
    await pool.query(sql);
    console.log('OK:', path.basename(filePath));
  } catch (err) {
    console.error('ERROR running', filePath, err.message);
    throw err;
  }
}

(async () => {
  try {
    await runFile(path.join(__dirname, '..', 'migrations', '001_init.sql'));
    await runFile(path.join(__dirname, '..', 'migrations', '002_seed.sql'));
    console.log('Migrations complete.');
  } catch (err) {
    console.error('Migrations failed:', err);
  } finally {
    await pool.end();
    process.exit(0);
  }
})();
