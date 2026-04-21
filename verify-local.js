const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://aram-analytics-user:aram-analytics-password@127.0.0.1:5432/aram-analytics-db-local"
});

async function test() {
  try {
    await client.connect();
    
    const res = await client.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('information_schema', 'pg_catalog') ORDER BY table_schema, table_name");
    console.log("Found " + res.rows.length + " tables in aram-analytics-db-local:");
    res.rows.forEach(r => console.log(`- ${r.table_name}`));
    
    await client.end();
  } catch (err) {
    console.error("Failed:", err.message);
  }
}

test();
