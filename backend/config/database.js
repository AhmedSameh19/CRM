const { Pool } = require('pg');
require('dotenv').config({path: '../.env'});
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: {
    rejectUnauthorized: false,
    sslmode: process.env.DB_SSL_MODE,
    // Add CA certificate if provided
    ca: process.env.DB_CA_CERT_PATH ? require('fs').readFileSync(process.env.DB_CA_CERT_PATH) : undefined
  },
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 10000, // Return an error after 10 seconds if connection could not be established
  statement_timeout: 30000, // 30 seconds
  query_timeout: 30000, // 30 seconds
});

// Test the connection
async function connectToDatabase() {
  try {
    // Attempt to get a client from the pool and release it immediately
    const client = await pool.connect();
    client.release();
    console.log('Database connection established successfully');
    return true;
  } catch (err) {
    console.error('Error connecting to the database:', err);
    return false;
  }
}

pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  connectToDatabase
}; 