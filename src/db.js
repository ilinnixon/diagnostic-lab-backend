const { Pool } = require('pg');
require('dotenv').config(); // load .env

// Create a connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Optional: Log a message when connected
pool.connect()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch((err) => console.error("DB connection error:", err.message));

// Export pool for use in routes
module.exports = pool;
