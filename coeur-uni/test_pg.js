const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  connectionTimeoutMillis: 15000,
});

async function main() {
  console.log("Testing pg Pool connection...");
  const client = await pool.connect();
  console.log("✓ Connected to PostgreSQL successfully!");
  const res = await client.query("SELECT current_database(), current_schema();");
  console.log("Result:", res.rows[0]);
  const users = await client.query("SELECT id, email, role, status FROM coeur_uni.user_accounts;");
  console.log("User accounts in DB:", users.rows);
  client.release();
  await pool.end();
}

main().catch(console.error);
