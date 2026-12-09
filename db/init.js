require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { getPool } = require('./database');

async function init() {
  const pool = getPool();
  if (!pool) {
    console.error('DATABASE_URL is not set. Please configure .env before running db:init.');
    process.exit(1);
  }

  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await pool.query(schemaSql);
    await pool.query(seedSql);
    console.log('Database schema and seed data applied successfully.');
  } catch (err) {
    console.error('Database initialization failed:', err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

init();
