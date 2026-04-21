const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://aram-analytics-user:aram-analytics-password@127.0.0.1:5432/aram-analytics-db-local"
});

async function test() {
  try {
    await client.connect();
    console.log("Connected successfully to aram-analytics-db-local");
    const res = await client.query('SELECT current_database()');
    console.log("Current database:", res.rows[0].current_database);
    await client.end();
  } catch (err) {
    console.error("Connection failed:", err.message);
  }
}

test();
