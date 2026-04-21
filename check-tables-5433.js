const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://postgres:root@localhost:5433/aram-analytics-db-local"
});

async function test() {
  try {
    await client.connect();
    console.log("Connected to 5433 as aram-analytics-user");
    
    const res = await client.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('information_schema', 'pg_catalog') ORDER BY table_schema, table_name");
    console.log("Found " + res.rows.length + " tables:");
    res.rows.forEach(r => console.log(`- [${r.table_schema}] ${r.table_name}`));
    
    // Check for users
    const users = await client.query("SELECT count(*) FROM users");
    console.log("Users count:", users.rows[0].count);

    await client.end();
  } catch (err) {
    console.error("Failed:", err.message);
  }
}

test();
