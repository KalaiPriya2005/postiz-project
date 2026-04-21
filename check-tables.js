const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://aram-analytics-user:aram-analytics-password@127.0.0.1:5432/aram_analytics"
});

async function test() {
  try {
    await client.connect();
    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name");
    console.log("Found " + res.rows.length + " tables in aram_analytics:");
    res.rows.forEach(r => console.log("- " + r.table_name));
    await client.end();
  } catch (err) {
    console.error("Connection failed:", err.message);
  }
}

test();
