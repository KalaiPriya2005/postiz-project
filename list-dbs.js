const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://aram-analytics-user:aram-analytics-password@127.0.0.1:5432/postgres" // Connect to postgres db first
});

async function test() {
  try {
    await client.connect();
    console.log("Connected to postgres db");
    const res = await client.query('SELECT datname FROM pg_database');
    console.log("Databases:", res.rows.map(r => r.datname));
    await client.end();
  } catch (err) {
    console.error("Connection failed:", err.message);
  }
}

test();
