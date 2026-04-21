const { Client } = require('pg');
const client = new Client({
  connectionString: "postgresql://postgres:root@localhost:5432/postgres" // Connect to default postgres first
});

async function test() {
  try {
    await client.connect();
    console.log("Connected as postgres");
    
    const dbRes = await client.query("SELECT datname FROM pg_database WHERE datistemplate = false;");
    console.log("Databases:", dbRes.rows.map(r => r.datname));
    
    // Check aram_analytics tables
    const client2 = new Client({
      connectionString: "postgresql://postgres:root@localhost:5432/aram_analytics"
    });
    await client2.connect();
    const tableRes = await client2.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
    console.log("Tables in aram_analytics (as postgres):", tableRes.rows.map(r => r.table_name));
    await client2.end();

    // Check aram-analytics-db-local tables
    const client3 = new Client({
      connectionString: "postgresql://postgres:root@localhost:5432/aram-analytics-db-local"
    });
    await client3.connect();
    const tableResLocal = await client3.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
    console.log("Tables in aram-analytics-db-local (as postgres):", tableResLocal.rows.map(r => r.table_name));
    await client3.end();

    await client.end();
  } catch (err) {
    console.error("Failed:", err.message);
  }
}

test();
